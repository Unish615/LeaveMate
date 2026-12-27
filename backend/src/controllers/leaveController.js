const LeaveTypeModel = require('../models/leaveTypeModel');
const LeaveBalanceModel = require('../models/leaveBalanceModel');
const LeaveRequestModel = require('../models/leaveRequestModel');
const NotificationModel = require('../models/notificationModel');
const EmployeeModel = require('../models/employeeModel');
const { calculateLeaveDays } = require('../utils/dateUtils');
const { storeUpload, removeUpload, uploadPath } = require('../utils/files');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const fs = require('fs');

/**
 * GET /api/leaves/types
 * Lists available leave types.
 */
async function getLeaveTypes(_req, res, next) {
  try {
    const types = await LeaveTypeModel.findAll();
    return sendSuccess(res, 200, 'Leave types retrieved.', { leave_types: types });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/leaves/balances?year=2026
 * Returns the logged-in employee's leave balances for the requested year.
 */
async function getMyBalances(req, res, next) {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const balances = await LeaveBalanceModel.findByEmployeeAndYear(req.user.employee_id, year);
    return sendSuccess(res, 200, 'Leave balances retrieved.', { year, balances });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/leaves/my-requests
 * Lists the logged-in employee's leave request history.
 */
async function getMyRequests(req, res, next) {
  try {
    const requests = await LeaveRequestModel.findByEmployee(req.user.employee_id);
    return sendSuccess(res, 200, 'Leave requests retrieved.', { requests });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/leaves/apply
 * Submits a new leave request for the logged-in employee.
 */
async function applyForLeave(req, res, next) {
  let savedFilename;
  try {
    const { leave_type_id, start_date, end_date, reason } = req.body;

    if (!leave_type_id || !start_date || !end_date || !reason || !String(reason).trim()) {
      return sendError(res, 400, 'leave_type_id, start_date, end_date, and reason are required.');
    }
    const leaveTypeId = Number(leave_type_id);
    if (!Number.isInteger(leaveTypeId) || leaveTypeId < 1) return sendError(res, 400, 'Select a valid leave type.');
    if (String(reason).trim().length > 1000) return sendError(res, 400, 'Reason must be 1000 characters or fewer.');

    const totalDays = calculateLeaveDays(start_date, end_date);
    if (!totalDays) {
      return sendError(res, 400, 'Invalid date range. Use YYYY-MM-DD and ensure end_date >= start_date.');
    }

    const leaveType = await LeaveTypeModel.findById(leaveTypeId);
    if (!leaveType) {
      return sendError(res, 404, 'Selected leave type does not exist.');
    }

    const leaveYear = Number(start_date.slice(0, 4));
    const balance = await LeaveBalanceModel.findOne(
      req.user.employee_id,
      leaveType.leave_type_id,
      leaveYear
    );

    if (!balance || balance.remaining_days < totalDays) {
      const available = balance ? balance.remaining_days : 0;
      return sendError(
        res,
        400,
        `Insufficient ${leaveType.type_name} leave balance. Requested ${totalDays} day(s), remaining ${available} day(s).`
      );
    }

    const created = await LeaveRequestModel.create({
      employee_id: req.user.employee_id,
      leave_type_id: leaveType.leave_type_id,
      start_date,
      end_date,
      total_days: totalDays,
      reason: String(reason).trim(),
      document: req.file ? {
        filename: savedFilename = await storeUpload(req.file, 'leave'),
        originalname: req.file.originalname.slice(0, 255),
        mimetype: req.file.mimetype,
        size: req.file.size,
      } : null,
    });

    return sendSuccess(res, 201, 'Leave request submitted successfully.', {
      request: created,
    });
  } catch (err) {
    if (savedFilename) await removeUpload(savedFilename, 'leave').catch(() => {});
    return next(err);
  }
}

async function updateMyRequest(req, res, next) {
  let savedFilename;
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId < 1) return sendError(res, 400, 'Leave request ID must be a positive integer.');
    const { leave_type_id, start_date, end_date, reason } = req.body || {};
    if (!leave_type_id || !start_date || !end_date || typeof reason !== 'string' || !reason.trim()) {
      return sendError(res, 400, 'leave_type_id, start_date, end_date, and reason are required.');
    }
    if (reason.trim().length > 1000) return sendError(res, 400, 'Reason must be 1000 characters or fewer.');
    const leaveTypeId = Number(leave_type_id);
    if (!Number.isInteger(leaveTypeId) || leaveTypeId < 1) return sendError(res, 400, 'Select a valid leave type.');
    const totalDays = calculateLeaveDays(start_date, end_date);
    if (!totalDays) return sendError(res, 400, 'Invalid date range. Use YYYY-MM-DD and ensure end_date >= start_date.');
    const leaveType = await LeaveTypeModel.findById(leaveTypeId);
    if (!leaveType) return sendError(res, 404, 'Selected leave type does not exist.');
    const leaveYear = Number(start_date.slice(0, 4));
    const balance = await LeaveBalanceModel.findOne(req.user.employee_id, leaveTypeId, leaveYear);
    if (!balance || balance.remaining_days < totalDays) {
      return sendError(res, 400, `Insufficient ${leaveType.type_name} leave balance. Requested ${totalDays} day(s), remaining ${balance?.remaining_days || 0} day(s).`);
    }
    const document = req.file ? {
      filename: savedFilename = await storeUpload(req.file, 'leave'),
      originalname: req.file.originalname.slice(0, 255),
      mimetype: req.file.mimetype,
      size: req.file.size,
    } : null;
    const result = await LeaveRequestModel.updatePending({
      requestId, employeeId: req.user.employee_id, leave_type_id: leaveTypeId,
      start_date, end_date, total_days: totalDays, reason: reason.trim(), document,
    });
    if (!result.found) {
      if (savedFilename) await removeUpload(savedFilename, 'leave');
      return sendError(res, 404, 'Leave request not found.');
    }
    if (!result.pending) {
      if (savedFilename) await removeUpload(savedFilename, 'leave');
      return sendError(res, 409, 'Only pending leave requests can be edited.');
    }
    if (result.oldDocument) await removeUpload(result.oldDocument, 'leave');
    return sendSuccess(res, 200, 'Leave request updated successfully.', { request: result.request });
  } catch (err) {
    if (savedFilename) await removeUpload(savedFilename, 'leave').catch(() => {});
    return next(err);
  }
}

async function cancelMyRequest(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId < 1) return sendError(res, 400, 'Leave request ID must be a positive integer.');
    const result = await LeaveRequestModel.cancelPending(requestId, req.user.employee_id);
    if (!result.found) return sendError(res, 404, 'Leave request not found.');
    if (!result.pending) return sendError(res, 409, 'Only pending leave requests can be cancelled.');
    return sendSuccess(res, 200, 'Leave request cancelled.', { request: result.request });
  } catch (err) { return next(err); }
}

async function downloadRequestDocument(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId < 1) return sendError(res, 400, 'Leave request ID must be a positive integer.');
    const leaveRequest = await LeaveRequestModel.findById(requestId);
    if (!leaveRequest) return sendError(res, 404, 'Leave request not found.');
    let allowed = req.user.role === 'HR' || leaveRequest.employee_id === req.user.employee_id;
    if (req.user.role === 'Manager' && !allowed) {
      const owner = await EmployeeModel.findById(leaveRequest.employee_id);
      allowed = owner?.manager_id === req.user.employee_id;
    }
    if (!allowed) return sendError(res, 403, 'You are not allowed to access this leave document.');
    const filePath = uploadPath(leaveRequest.document_filename, 'leave');
    if (!filePath || !fs.existsSync(filePath)) return sendError(res, 404, 'No supporting document is available.');
    res.type(leaveRequest.document_mime_type || 'application/octet-stream');
    return res.download(filePath, leaveRequest.document_original_name || 'leave-document');
  } catch (err) { return next(err); }
}

/**
 * GET /api/leaves/notifications
 * Lists notifications for the logged-in employee.
 */
async function getMyNotifications(req, res, next) {
  try {
    const notifications = await NotificationModel.findByEmployee(req.user.employee_id);
    return sendSuccess(res, 200, 'Notifications retrieved.', { notifications });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/leaves/notifications/:id/read
 * Marks a notification as read for the logged-in employee.
 */
async function markNotificationRead(req, res, next) {
  try {
    const notificationId = Number(req.params.id);
    const updated = await NotificationModel.markAsRead(notificationId, req.user.employee_id);
    if (!updated) {
      return sendError(res, 404, 'Notification not found.');
    }
    return sendSuccess(res, 200, 'Notification marked as read.', { notification: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getLeaveTypes,
  getMyBalances,
  getMyRequests,
  applyForLeave,
  updateMyRequest,
  cancelMyRequest,
  downloadRequestDocument,
  getMyNotifications,
  markNotificationRead,
};

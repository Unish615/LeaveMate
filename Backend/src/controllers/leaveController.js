const LeaveTypeModel = require('../models/leaveTypeModel');
const LeaveBalanceModel = require('../models/leaveBalanceModel');
const LeaveRequestModel = require('../models/leaveRequestModel');
const NotificationModel = require('../models/notificationModel');
const { calculateLeaveDays } = require('../utils/dateUtils');
const { sendSuccess, sendError } = require('../utils/apiResponse');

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
  try {
    const { leave_type_id, start_date, end_date, reason } = req.body;

    if (!leave_type_id || !start_date || !end_date || !reason || !String(reason).trim()) {
      return sendError(res, 400, 'leave_type_id, start_date, end_date, and reason are required.');
    }

    const totalDays = calculateLeaveDays(start_date, end_date);
    if (!totalDays) {
      return sendError(res, 400, 'Invalid date range. Use YYYY-MM-DD and ensure end_date >= start_date.');
    }

    const leaveType = await LeaveTypeModel.findById(Number(leave_type_id));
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
    });

    return sendSuccess(res, 201, 'Leave request submitted successfully.', {
      request: created,
    });
  } catch (err) {
    return next(err);
  }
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
  getMyNotifications,
  markNotificationRead,
};

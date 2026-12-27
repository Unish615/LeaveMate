const LeaveRequestModel = require('../models/leaveRequestModel');
const EmployeeModel = require('../models/employeeModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

/**
 * GET /api/manager/requests?status=Pending
 * Lists team leave requests for the logged-in Manager (or all requests for HR).
 */
async function getTeamRequests(req, res, next) {
  try {
    const allowedStatuses = ['Pending', 'Approved', 'Rejected', 'Cancelled'];
    const status = req.query.status && allowedStatuses.includes(req.query.status)
      ? req.query.status
      : null;

    const requests = req.user.role === 'HR'
      ? await LeaveRequestModel.findAll({ status })
      : await LeaveRequestModel.findForManager(req.user.employee_id, status);

    return sendSuccess(res, 200, 'Team leave requests retrieved.', { requests });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/manager/requests/:id/review
 * Approves or rejects a team member's pending leave request.
 */
async function reviewTeamRequest(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const { decision } = req.body;

    if (!['Approved', 'Rejected'].includes(decision)) {
      return sendError(res, 400, "Decision must be either 'Approved' or 'Rejected'.");
    }

    const targetRequest = await LeaveRequestModel.findById(requestId);
    if (!targetRequest) {
      return sendError(res, 404, 'Leave request not found.');
    }

    if (req.user.role === 'Manager') {
      const requester = await EmployeeModel.findById(targetRequest.employee_id);
      if (!requester || requester.manager_id !== req.user.employee_id) {
        return sendError(res, 403, 'You can only review leave requests from your own team.');
      }
    }

    const updated = await LeaveRequestModel.reviewRequest({
      requestId,
      reviewerId: req.user.employee_id,
      decision,
    });

    return sendSuccess(
      res,
      200,
      `${updated.employee_name}'s request was ${decision.toLowerCase()}. They have been notified.`,
      { request: updated }
    );
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getTeamRequests,
  reviewTeamRequest,
};

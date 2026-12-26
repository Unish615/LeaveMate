const DepartmentModel = require('../models/departmentModel');
const HolidayModel = require('../models/holidayModel');
const { parseIsoDate } = require('../utils/dateUtils');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function validateDepartment(body, partial = false) {
  const { department_name, description } = body || {};
  if (!partial || department_name !== undefined) {
    if (typeof department_name !== 'string' || !department_name.trim() || department_name.trim().length > 50) {
      return 'Department name must be between 1 and 50 characters.';
    }
  }
  if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 255)) {
    return 'Description must be 255 characters or fewer.';
  }
  return null;
}

function validateHoliday(body, partial = false) {
  const { holiday_name, holiday_date, description } = body || {};
  if (!partial || holiday_name !== undefined) {
    if (typeof holiday_name !== 'string' || !holiday_name.trim() || holiday_name.trim().length > 100) {
      return 'Holiday name must be between 1 and 100 characters.';
    }
  }
  if (!partial || holiday_date !== undefined) {
    if (!parseIsoDate(holiday_date)) return 'Holiday date must be a valid YYYY-MM-DD date.';
  }
  if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 255)) {
    return 'Description must be 255 characters or fewer.';
  }
  return null;
}

function validId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function listDepartments(_req, res, next) {
  try {
    return sendSuccess(res, 200, 'Departments retrieved.', { departments: await DepartmentModel.findAll() });
  } catch (err) { return next(err); }
}

async function createDepartment(req, res, next) {
  try {
    const validation = validateDepartment(req.body);
    if (validation) return sendError(res, 400, validation);
    const department = await DepartmentModel.create({
      department_name: req.body.department_name.trim(),
      description: req.body.description?.trim() || null,
    });
    return sendSuccess(res, 201, 'Department created successfully.', { department });
  } catch (err) { return next(err); }
}

async function updateDepartment(req, res, next) {
  try {
    const departmentId = validId(req.params.id);
    if (!departmentId) return sendError(res, 400, 'Department ID must be a positive integer.');
    const validation = validateDepartment(req.body, true);
    if (validation) return sendError(res, 400, validation);
    if (!Object.keys(req.body || {}).some((key) => ['department_name', 'description'].includes(key))) {
      return sendError(res, 400, 'Provide a department name or description to update.');
    }
    const department = await DepartmentModel.update(departmentId, {
      department_name: req.body.department_name?.trim(),
      description: req.body.description === undefined ? undefined : (req.body.description?.trim() || null),
    });
    if (!department) return sendError(res, 404, 'Department not found.');
    return sendSuccess(res, 200, 'Department updated successfully.', { department });
  } catch (err) { return next(err); }
}

async function deleteDepartment(req, res, next) {
  try {
    const departmentId = validId(req.params.id);
    if (!departmentId) return sendError(res, 400, 'Department ID must be a positive integer.');
    const result = await DepartmentModel.delete(departmentId);
    if (!result.found) return sendError(res, 404, 'Department not found.');
    if (result.inUse) return sendError(res, 409, 'Move employees out of this department before deleting it.');
    return sendSuccess(res, 200, 'Department deleted successfully.');
  } catch (err) { return next(err); }
}

async function listHolidays(req, res, next) {
  try {
    let year;
    if (req.query.year !== undefined) {
      year = Number(req.query.year);
      if (!Number.isInteger(year) || year < 1900 || year > 9999) return sendError(res, 400, 'Year must be a valid four-digit year.');
    }
    return sendSuccess(res, 200, 'Holidays retrieved.', { holidays: await HolidayModel.findAll({ year }) });
  } catch (err) { return next(err); }
}

async function createHoliday(req, res, next) {
  try {
    const validation = validateHoliday(req.body);
    if (validation) return sendError(res, 400, validation);
    const holiday = await HolidayModel.create({
      holiday_name: req.body.holiday_name.trim(),
      holiday_date: req.body.holiday_date,
      description: req.body.description?.trim() || null,
    });
    return sendSuccess(res, 201, 'Holiday created successfully.', { holiday });
  } catch (err) { return next(err); }
}

async function updateHoliday(req, res, next) {
  try {
    const holidayId = validId(req.params.id);
    if (!holidayId) return sendError(res, 400, 'Holiday ID must be a positive integer.');
    const validation = validateHoliday(req.body, true);
    if (validation) return sendError(res, 400, validation);
    if (!Object.keys(req.body || {}).some((key) => ['holiday_name', 'holiday_date', 'description'].includes(key))) {
      return sendError(res, 400, 'Provide a holiday field to update.');
    }
    const holiday = await HolidayModel.update(holidayId, {
      holiday_name: req.body.holiday_name?.trim(),
      holiday_date: req.body.holiday_date,
      description: req.body.description === undefined ? undefined : (req.body.description?.trim() || null),
    });
    if (!holiday) return sendError(res, 404, 'Holiday not found.');
    return sendSuccess(res, 200, 'Holiday updated successfully.', { holiday });
  } catch (err) { return next(err); }
}

async function deleteHoliday(req, res, next) {
  try {
    const holidayId = validId(req.params.id);
    if (!holidayId) return sendError(res, 400, 'Holiday ID must be a positive integer.');
    if (!await HolidayModel.delete(holidayId)) return sendError(res, 404, 'Holiday not found.');
    return sendSuccess(res, 200, 'Holiday deleted successfully.');
  } catch (err) { return next(err); }
}

module.exports = {
  listDepartments, createDepartment, updateDepartment, deleteDepartment,
  listHolidays, createHoliday, updateHoliday, deleteHoliday,
};

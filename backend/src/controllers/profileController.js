const fs = require('fs');
const EmployeeModel = require('../models/employeeModel');
const { storeUpload, removeUpload, uploadPath } = require('../utils/files');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function getProfile(req, res) {
  return sendSuccess(res, 200, 'Profile retrieved.', { user: req.user });
}

async function updateProfile(req, res, next) {
  try {
    const fullName = req.body?.full_name;
    if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 100) {
      return sendError(res, 400, 'Full name must be between 2 and 100 characters.');
    }
    const user = await EmployeeModel.updateOwnProfile(req.user.employee_id, { full_name: fullName.trim() });
    return sendSuccess(res, 200, 'Profile updated successfully.', { user });
  } catch (err) { return next(err); }
}

async function uploadPhoto(req, res, next) {
  let filename;
  let persisted = false;
  try {
    if (!req.file) return sendError(res, 400, 'Choose a JPG or PNG profile picture.');
    filename = await storeUpload(req.file, 'profile');
    const previous = req.user.profile_image_filename;
    const result = await EmployeeModel.updateProfilePhoto(req.user.employee_id, filename);
    if (!result) {
      await removeUpload(filename, 'profile');
      return sendError(res, 404, 'Employee account not found.');
    }
    persisted = true;
    const user = await EmployeeModel.findById(req.user.employee_id);
    if (previous) await removeUpload(previous, 'profile').catch(() => {});
    return sendSuccess(res, 200, 'Profile picture updated.', { user });
  } catch (err) {
    if (filename && !persisted) await removeUpload(filename, 'profile').catch(() => {});
    return next(err);
  }
}

async function getPhoto(req, res, next) {
  try {
    const photoPath = uploadPath(req.user.profile_image_filename, 'profile');
    if (!photoPath || !fs.existsSync(photoPath)) return sendError(res, 404, 'No profile picture has been uploaded.');
    return res.sendFile(photoPath);
  } catch (err) { return next(err); }
}

module.exports = { getProfile, updateProfile, uploadPhoto, getPhoto };

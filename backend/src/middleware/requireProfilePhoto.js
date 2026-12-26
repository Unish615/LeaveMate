const { sendError } = require('../utils/apiResponse');

function requireProfilePhoto(req, res, next) {
  if (['Employee', 'Manager'].includes(req.user?.role) && !req.user.profile_image_filename) {
    return sendError(res, 403, 'Upload a profile picture before using LeaveMate.');
  }
  return next();
}

module.exports = requireProfilePhoto;

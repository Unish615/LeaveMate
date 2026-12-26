const multer = require('multer');
const AppError = require('../utils/AppError');

const PROFILE_TYPES = new Set(['image/jpeg', 'image/png']);
const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

function makeUpload(allowedTypes, maxBytes) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter(_req, file, callback) {
      if (!allowedTypes.has(file.mimetype)) {
        return callback(new AppError('Choose a supported file type.', 400));
      }
      return callback(null, true);
    },
  });
}

const profilePhotoUpload = makeUpload(PROFILE_TYPES, 5 * 1024 * 1024);
const leaveDocumentUpload = makeUpload(DOCUMENT_TYPES, 10 * 1024 * 1024);

module.exports = { profilePhotoUpload, leaveDocumentUpload };

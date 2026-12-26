const AppError = require('../utils/AppError');

function hasExpectedSignature(file) {
  const buffer = file.buffer;
  if (!Buffer.isBuffer(buffer)) return false;
  if (file.mimetype === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (file.mimetype === 'image/png') {
    return buffer.length >= 8 && Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).equals(buffer.subarray(0, 8));
  }
  if (file.mimetype === 'application/pdf') {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

function checkFileSignature(req, _res, next) {
  if (!req.file) return next();
  if (!hasExpectedSignature(req.file)) {
    return next(new AppError('The uploaded file does not match its declared type.', 400));
  }
  return next();
}

module.exports = { checkFileSignature, hasExpectedSignature };

const path = require('path');

const uploadRoot = path.resolve(__dirname, '../../uploads');

module.exports = {
  uploadRoot,
  profileUploadDir: path.join(uploadRoot, 'profiles'),
  leaveUploadDir: path.join(uploadRoot, 'leave-documents'),
};

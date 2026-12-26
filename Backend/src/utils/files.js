const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const { profileUploadDir, leaveUploadDir } = require('../config/paths');

const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'application/pdf': '.pdf',
};

async function storeUpload(file, kind) {
  const directory = kind === 'profile' ? profileUploadDir : leaveUploadDir;
  const extension = EXTENSIONS[file.mimetype];
  if (!extension) throw new Error('Unsupported verified file type.');
  await fs.mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}${extension}`;
  await fs.writeFile(path.join(directory, filename), file.buffer, { flag: 'wx' });
  return filename;
}

async function removeUpload(filename, kind) {
  if (!filename || path.basename(filename) !== filename) return;
  const directory = kind === 'profile' ? profileUploadDir : leaveUploadDir;
  await fs.rm(path.join(directory, filename), { force: true });
}

function uploadPath(filename, kind) {
  if (!filename || path.basename(filename) !== filename) return null;
  const directory = kind === 'profile' ? profileUploadDir : leaveUploadDir;
  return path.join(directory, filename);
}

module.exports = { storeUpload, removeUpload, uploadPath };

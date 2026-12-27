const express = require('express');
const profileController = require('../controllers/profileController');
const { authenticate } = require('../middleware/authMiddleware');
const { profilePhotoUpload } = require('../middleware/upload');
const { checkFileSignature } = require('../middleware/checkFileSignature');

const router = express.Router();
router.use(authenticate);
router.get('/', profileController.getProfile);
router.patch('/', profileController.updateProfile);
router.put('/photo', profilePhotoUpload.single('photo'), checkFileSignature, profileController.uploadPhoto);
router.get('/photo', profileController.getPhoto);

module.exports = router;

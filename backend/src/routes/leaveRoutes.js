const express = require('express');
const leaveController = require('../controllers/leaveController');
const { authenticate } = require('../middleware/authMiddleware');
const { leaveDocumentUpload } = require('../middleware/upload');
const { checkFileSignature } = require('../middleware/checkFileSignature');
const requireProfilePhoto = require('../middleware/requireProfilePhoto');

const router = express.Router();

router.use(authenticate, requireProfilePhoto);

router.get('/types', leaveController.getLeaveTypes);
router.get('/balances', leaveController.getMyBalances);
router.get('/my-requests', leaveController.getMyRequests);
router.post('/apply', leaveDocumentUpload.single('document'), checkFileSignature, leaveController.applyForLeave);
router.patch('/my-requests/:id', leaveDocumentUpload.single('document'), checkFileSignature, leaveController.updateMyRequest);
router.delete('/my-requests/:id', leaveController.cancelMyRequest);
router.get('/requests/:id/document', leaveController.downloadRequestDocument);
router.get('/notifications', leaveController.getMyNotifications);
router.patch('/notifications/:id/read', leaveController.markNotificationRead);

module.exports = router;

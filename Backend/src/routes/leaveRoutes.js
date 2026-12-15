const express = require('express');
const leaveController = require('../controllers/leaveController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/types', leaveController.getLeaveTypes);
router.get('/balances', leaveController.getMyBalances);
router.get('/my-requests', leaveController.getMyRequests);
router.post('/apply', leaveController.applyForLeave);
router.get('/notifications', leaveController.getMyNotifications);
router.patch('/notifications/:id/read', leaveController.markNotificationRead);

module.exports = router;

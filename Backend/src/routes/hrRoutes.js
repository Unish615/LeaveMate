const express = require('express');
const hrController = require('../controllers/hrController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate, authorizeRoles('HR'));

router.get('/employees', hrController.listEmployees);
router.post('/employees', hrController.createEmployee);
router.patch('/employees/:id', hrController.updateEmployee);

router.get('/leave-types', hrController.listLeaveTypes);
router.post('/leave-types', hrController.createLeaveType);
router.patch('/leave-types/:id', hrController.updateLeaveType);
router.delete('/leave-types/:id', hrController.deleteLeaveType);

router.get('/requests', hrController.listAllRequests);
router.get('/reports/summary', hrController.getSummaryReport);
router.get('/reports/on-leave-today', hrController.getOnLeaveTodayReport);

module.exports = router;

const express = require('express');
const hrController = require('../controllers/hrController');
const directoryController = require('../controllers/directoryController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate, authorizeRoles('HR'));

router.get('/employees', hrController.listEmployees);
router.post('/employees', hrController.createEmployee);
router.get('/employees/:id', hrController.getEmployee);
router.patch('/employees/:id', hrController.updateEmployee);
router.delete('/employees/:id', hrController.deactivateEmployee);

router.get('/departments', directoryController.listDepartments);
router.post('/departments', directoryController.createDepartment);
router.patch('/departments/:id', directoryController.updateDepartment);
router.delete('/departments/:id', directoryController.deleteDepartment);

router.get('/holidays', directoryController.listHolidays);
router.post('/holidays', directoryController.createHoliday);
router.patch('/holidays/:id', directoryController.updateHoliday);
router.delete('/holidays/:id', directoryController.deleteHoliday);

router.get('/leave-types', hrController.listLeaveTypes);
router.post('/leave-types', hrController.createLeaveType);
router.patch('/leave-types/:id', hrController.updateLeaveType);
router.delete('/leave-types/:id', hrController.deleteLeaveType);

router.get('/requests', hrController.listAllRequests);
router.get('/reports/summary', hrController.getSummaryReport);
router.get('/reports/on-leave-today', hrController.getOnLeaveTodayReport);

module.exports = router;

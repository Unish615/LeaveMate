const express = require('express');
const managerController = require('../controllers/managerController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate, authorizeRoles('Manager', 'HR'));

router.get('/requests', managerController.getTeamRequests);
router.patch('/requests/:id/review', managerController.reviewTeamRequest);

module.exports = router;

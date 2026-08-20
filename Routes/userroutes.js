const express = require('express');

const router = express.Router();

// Import user controller
const userController = require('../controllers/usercontroller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// Routes
router.post('/createuser', userController.createUser);
router.post('/bootstrap-superadmin', userController.bootstrapSuperadmin);
router.post('/createstaff', protect, authorize('superadmin'), userController.createStaffUser);
router.post('/login', userController.loginUser);
router.post('/loginuser', userController.loginUser);

module.exports = router;

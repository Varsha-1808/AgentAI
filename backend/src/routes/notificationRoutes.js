const express = require('express');
const { testNotification, processDeadlines, getNotificationLogs } = require('../controllers/notificationController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

router.use(auth);

router.post('/test', testNotification);
router.get('/logs', getNotificationLogs);

router.post('/process-deadlines', admin, processDeadlines);

module.exports = router;

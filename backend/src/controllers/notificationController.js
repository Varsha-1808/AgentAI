const asyncHandler = require('../utils/asyncHandler');
const { sendNotification, processDeadlines, getNotificationLogs } = require('../services/notificationService');

exports.testNotification = asyncHandler(async (req, res) => {
  const { channel, recipient, subject, message } = req.body;
  
  const success = await sendNotification({
    userId: req.user.userId,
    channel,
    recipient,
    subject,
    message
  });
  
  res.json({
    success: true,
    message: success ? 'Notification sent (or simulated)' : 'Notification failed to send'
  });
});

exports.processDeadlines = asyncHandler(async (req, res) => {
  // Normally this would run as a cron job, but we expose it for testing/demo
  // We'll process deadlines for the admin user calling it, or we could pass a userId
  const userId = req.body.userId || req.user.userId;
  
  const result = await processDeadlines(userId);
  
  res.json({
    success: true,
    data: result
  });
});

exports.getNotificationLogs = asyncHandler(async (req, res) => {
  const logs = await getNotificationLogs(req.user.userId);
  res.json({ success: true, data: logs });
});

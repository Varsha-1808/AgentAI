const demoStore = require('../data/demoStore');
const dbService = require('./demoDatabaseService');

const sendEmail = async ({ to, subject, text }) => {
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== 'simulate') {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'CareerPilot AI <noreply@careerpilotai.com>',
        to,
        subject,
        text
      })
    });
    return response.ok;
  }
  console.log(`[Simulated Email] To: ${to} | Subject: ${subject}`);
  return true;
};

const sendWhatsApp = async ({ to, text }) => {
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID) {
    const response = await fetch(`https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text }
      })
    });
    return response.ok;
  }
  console.log(`[Simulated WhatsApp] To: ${to} | Message: ${text}`);
  return true;
};

const logNotification = async (data) => {
  if (dbService.isDemoMode()) {
    return demoStore.create('notificationLogs', data);
  }
  const NotificationLog = require('../models/NotificationLog');
  return await NotificationLog.create(data);
};

const sendNotification = async ({ userId, channel, recipient, subject, message, relatedOpportunity }) => {
  let success = false;
  
  if (channel === 'email') {
    success = await sendEmail({ to: recipient, subject, text: message });
  } else if (channel === 'whatsapp') {
    success = await sendWhatsApp({ to: recipient, text: message });
  }

  await logNotification({
    user: userId,
    channel,
    recipient,
    subject,
    message,
    status: success ? (process.env.RESEND_API_KEY === 'simulate' || !process.env.WHATSAPP_TOKEN ? 'simulated' : 'sent') : 'failed',
    relatedOpportunity
  });

  return success;
};

const processDeadlines = async (userId) => {
  let applications;
  if (dbService.isDemoMode()) {
    applications = demoStore.findByField('applications', 'user', userId);
  } else {
    const Application = require('../models/Application');
    applications = await Application.find({ user: userId }).populate('opportunity');
  }

  const upcomingDeadlines = applications.filter(app => {
    let opp = app.opportunity;
    if (dbService.isDemoMode()) {
      opp = demoStore.getById('opportunities', app.opportunity);
    }
    if (!opp || !opp.deadline) return false;
    
    const deadlineDate = new Date(opp.deadline);
    const today = new Date();
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 && diffDays <= 7 && app.status !== 'Applied' && app.status !== 'Rejected' && app.status !== 'Withdrawn';
  });

  let userProfile;
  if (dbService.isDemoMode()) {
    userProfile = demoStore.findOneByField('profiles', 'user', userId);
  } else {
    const Profile = require('../models/Profile');
    userProfile = await Profile.findOne({ user: userId });
  }

  let user;
  if (dbService.isDemoMode()) {
    user = demoStore.getById('users', userId);
  } else {
    const User = require('../models/User');
    user = await User.findById(userId);
  }

  let sentCount = 0;

  for (const app of upcomingDeadlines) {
    let opp = app.opportunity;
    if (dbService.isDemoMode()) opp = demoStore.getById('opportunities', app.opportunity);
    
    if (userProfile && userProfile.emailOptIn && user.email) {
      await sendNotification({
        userId,
        channel: 'email',
        recipient: user.email,
        subject: `Upcoming Deadline: ${opp.title}`,
        message: `Reminder: The deadline for ${opp.title} at ${opp.organization} is approaching on ${new Date(opp.deadline).toLocaleDateString()}. Complete your application soon!`,
        relatedOpportunity: opp._id || opp.id
      });
      sentCount++;
    }
    
    if (userProfile && userProfile.whatsappOptIn && userProfile.phone) {
      await sendNotification({
        userId,
        channel: 'whatsapp',
        recipient: userProfile.phone,
        message: `CareerPilot Reminder: Deadline for ${opp.title} at ${opp.organization} is ${new Date(opp.deadline).toLocaleDateString()}. Don't forget to apply!`,
        relatedOpportunity: opp._id || opp.id
      });
      sentCount++;
    }
  }

  return { processed: upcomingDeadlines.length, notificationsSent: sentCount };
};

const getNotificationLogs = async (userId) => {
  if (dbService.isDemoMode()) {
    return demoStore.findByField('notificationLogs', 'user', userId);
  }
  const NotificationLog = require('../models/NotificationLog');
  return await NotificationLog.find({ user: userId }).sort({ sentAt: -1 });
};

module.exports = {
  sendNotification,
  processDeadlines,
  getNotificationLogs
};

const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  channel: { type: String, enum: ['email', 'whatsapp'], required: true },
  recipient: { type: String, required: true },
  subject: { type: String },
  message: { type: String, required: true },
  status: { type: String, enum: ['sent', 'failed', 'simulated'], required: true },
  providerResponse: { type: mongoose.Schema.Types.Mixed },
  relatedOpportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
  sentAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('NotificationLog', notificationLogSchema);

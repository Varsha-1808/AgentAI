const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  status: { type: String, enum: ['Saved', 'Applied', 'Under Review', 'Shortlisted', 'Assessment', 'Interview', 'Accepted', 'Offer', 'Rejected', 'Withdrawn'], default: 'Saved' },
  appliedDate: { type: Date },
  nextAction: { type: String },
  nextActionDate: { type: Date },
  notes: { type: String },
  interviewDate: { type: Date }
}, { timestamps: true });

applicationSchema.index({ user: 1, opportunity: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);

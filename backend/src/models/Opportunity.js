const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  organization: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  opportunityType: { type: String, enum: ['Job', 'Internship', 'Scholarship', 'Hackathon', 'Graduate Program'], required: true },
  location: { type: String },
  isRemote: { type: Boolean, default: false },
  employmentType: { type: String },
  skills: [{ type: String }],
  experienceLevel: { type: String, enum: ['Entry', 'Mid', 'Senior'] },
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  currency: { type: String, default: 'USD' },
  applicationUrl: { type: String },
  deadline: { type: Date },
  postedDate: { type: Date, default: Date.now },
  source: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

opportunitySchema.index({ opportunityType: 1 });
opportunitySchema.index({ skills: 1 });
opportunitySchema.index({ deadline: 1 });
opportunitySchema.index({ isActive: 1 });
opportunitySchema.index({ title: 'text', organization: 'text', description: 'text' });

module.exports = mongoose.model('Opportunity', opportunitySchema);

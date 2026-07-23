const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  headline: { type: String },
  bio: { type: String },
  phone: { type: String },
  location: { type: String },
  education: { type: String },
  institution: { type: String },
  graduationYear: { type: Number },
  experienceLevel: { type: String, enum: ['Entry', 'Mid', 'Senior'], default: 'Entry' },
  yearsOfExperience: { type: Number, default: 0 },
  preferredRoles: [{ type: String }],
  preferredLocations: [{ type: String }],
  preferredOpportunityTypes: [{ type: String }],
  skills: [{ type: String }],
  interests: [{ type: String }],
  careerGoals: { type: String },
  linkedinUrl: { type: String },
  githubUrl: { type: String },
  portfolioUrl: { type: String },
  whatsappOptIn: { type: Boolean, default: false },
  emailOptIn: { type: Boolean, default: true },
  profileCompletion: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);

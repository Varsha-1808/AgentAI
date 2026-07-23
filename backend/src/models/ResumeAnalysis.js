const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeText: { type: String, required: true },
  targetRole: { type: String },
  overallScore: { type: Number, default: 0 },
  atsScore: { type: Number, default: 0 },
  formattingScore: { type: Number, default: 0 },
  contentScore: { type: Number, default: 0 },
  keywordScore: { type: Number, default: 0 },
  scores: {
    content: { type: Number },
    formatting: { type: Number },
    keywords: { type: Number },
    ats: { type: Number }
  },
  extractedSkills: [{ type: String }],
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  keywords: {
    matched: [{ type: String }],
    missing: [{ type: String }]
  },
  actionPlan: [{ type: String }],
  suggestions: {
    summary: [{ type: String }],
    skills: [{ type: String }],
    experience: [{ type: String }],
    education: [{ type: String }],
    general: [{ type: String }]
  },
  improvedSummary: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);

const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  matchScore: { type: Number, required: true },
  matchingSkills: [{ type: String }],
  missingSkills: [{ type: String }],
  reasons: [{ type: String }],
  nextSteps: [{ type: String }]
}, { timestamps: true });

recommendationSchema.index({ user: 1, opportunity: 1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);

const asyncHandler = require('../utils/asyncHandler');
const dbService = require('../services/demoDatabaseService');
const { generateRecommendations } = require('../services/careerAgentService');
const Profile = require('../models/Profile');
const Opportunity = require('../models/Opportunity');
const Recommendation = require('../models/Recommendation');

exports.generateRecommendations = asyncHandler(async (req, res) => {
  let userProfile, opportunities;

  if (dbService.isDemoMode()) {
    userProfile = dbService.demoStore.findOneByField('profiles', 'user', req.user.userId);
    opportunities = dbService.demoStore.getAll('opportunities');
  } else {
    userProfile = await Profile.findOne({ user: req.user.userId });
    opportunities = await Opportunity.find({ isActive: true });
  }

  if (!userProfile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  const recommendations = await generateRecommendations(userProfile, opportunities);
  
  const savedRecommendations = [];

  if (dbService.isDemoMode()) {
    // Delete old ones
    const allRecs = dbService.demoStore.getAll('recommendations');
    const userRecs = allRecs.filter(r => r.user === req.user.userId);
    userRecs.forEach(r => dbService.demoStore.delete('recommendations', r._id || r.id));

    // Save new ones
    for (const rec of recommendations) {
      const saved = dbService.demoStore.create('recommendations', {
        user: req.user.userId,
        opportunity: rec.opportunity._id || rec.opportunity.id,
        matchScore: rec.matchScore,
        matchingSkills: rec.matchingSkills,
        missingSkills: rec.missingSkills,
        reasons: rec.reasons,
        nextSteps: rec.nextSteps
      });
      savedRecommendations.push({ ...saved, opportunity: rec.opportunity });
    }
  } else {
    await Recommendation.deleteMany({ user: req.user.userId });
    
    for (const rec of recommendations) {
      const saved = await Recommendation.create({
        user: req.user.userId,
        opportunity: rec.opportunity._id,
        matchScore: rec.matchScore,
        matchingSkills: rec.matchingSkills,
        missingSkills: rec.missingSkills,
        reasons: rec.reasons,
        nextSteps: rec.nextSteps
      });
      const populated = await saved.populate('opportunity');
      savedRecommendations.push(populated);
    }
  }

  // Sort by match score descending
  savedRecommendations.sort((a, b) => b.matchScore - a.matchScore);

  res.json({ success: true, data: savedRecommendations });
});

exports.getRecommendations = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const recs = dbService.demoStore.findByField('recommendations', 'user', req.user.userId);
    
    const populated = recs.map(rec => {
      const opp = dbService.demoStore.getById('opportunities', rec.opportunity);
      return { ...rec, opportunity: opp };
    });
    
    populated.sort((a, b) => b.matchScore - a.matchScore);
    return res.json({ success: true, data: populated });
  }

  const recommendations = await Recommendation.find({ user: req.user.userId })
    .populate('opportunity')
    .sort({ matchScore: -1 });

  res.json({ success: true, data: recommendations });
});

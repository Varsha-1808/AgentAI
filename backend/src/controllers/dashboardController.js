const asyncHandler = require('../utils/asyncHandler');
const dbService = require('../services/demoDatabaseService');
const Profile = require('../models/Profile');
const Recommendation = require('../models/Recommendation');
const Application = require('../models/Application');
const ResumeAnalysis = require('../models/ResumeAnalysis');

exports.getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  
  let profile, recommendations, applications, resumeAnalyses;
  
  if (dbService.isDemoMode()) {
    profile = dbService.demoStore.findOneByField('profiles', 'user', userId);
    recommendations = dbService.demoStore.findByField('recommendations', 'user', userId);
    
    // Populate recommendations
    recommendations = recommendations.map(rec => ({
      ...rec,
      opportunity: dbService.demoStore.getById('opportunities', rec.opportunity)
    }));
    
    applications = dbService.demoStore.findByField('applications', 'user', userId);
    
    // Populate applications
    applications = applications.map(app => ({
      ...app,
      opportunity: dbService.demoStore.getById('opportunities', app.opportunity)
    }));
    
    resumeAnalyses = dbService.demoStore.findByField('resumeAnalyses', 'user', userId);
  } else {
    profile = await Profile.findOne({ user: userId });
    recommendations = await Recommendation.find({ user: userId }).populate('opportunity');
    applications = await Application.find({ user: userId }).populate('opportunity');
    resumeAnalyses = await ResumeAnalysis.find({ user: userId }).sort({ createdAt: -1 });
  }

  // Calculate stats
  const profileCompletion = profile ? profile.profileCompletion : 0;
  
  const highMatchRecommendations = recommendations.filter(r => r.matchScore >= 80).length;
  
  const applicationsByStatus = {
    Saved: 0, Applied: 0, Assessment: 0, Interview: 0, Offer: 0, Rejected: 0, Withdrawn: 0
  };
  
  applications.forEach(app => {
    if (applicationsByStatus[app.status] !== undefined) {
      applicationsByStatus[app.status]++;
    }
  });

  const today = new Date();
  const upcomingDeadlines = applications
    .filter(app => {
      const opp = app.opportunity;
      if (!opp || !opp.deadline) return false;
      const deadline = new Date(opp.deadline);
      return deadline > today && deadline <= new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days
    })
    .sort((a, b) => new Date(a.opportunity.deadline) - new Date(b.opportunity.deadline))
    .slice(0, 5);

  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  const topRecommendations = [...recommendations]
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);

  const latestResume = resumeAnalyses.length > 0 ? resumeAnalyses[0] : null;

  // Skill gap analysis
  const missingSkillsCount = {};
  recommendations.forEach(rec => {
    rec.missingSkills.forEach(skill => {
      missingSkillsCount[skill] = (missingSkillsCount[skill] || 0) + 1;
    });
  });
  
  const skillGapSummary = Object.entries(missingSkillsCount)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  res.json({
    success: true,
    data: {
      profileCompletion,
      totalRecommendations: recommendations.length,
      highMatchRecommendations,
      totalApplications: applications.length,
      applicationsByStatus,
      upcomingDeadlines,
      recentApplications,
      topRecommendations,
      resumeScore: latestResume ? latestResume.overallScore : null,
      skillGapSummary
    }
  });
});

const calculateOpportunityMatch = (userProfile, opportunity) => {
  let score = 0;
  let matchingSkills = [];
  let missingSkills = [];

  // Skills overlap (40%)
  if (opportunity.skills && opportunity.skills.length > 0 && userProfile.skills) {
    const oppSkillsLower = opportunity.skills.map(s => s.toLowerCase());
    const userSkillsLower = userProfile.skills.map(s => s.toLowerCase());
    
    matchingSkills = opportunity.skills.filter(s => userSkillsLower.includes(s.toLowerCase()));
    missingSkills = opportunity.skills.filter(s => !userSkillsLower.includes(s.toLowerCase()));
    
    const skillMatchPercentage = matchingSkills.length / opportunity.skills.length;
    score += skillMatchPercentage * 40;
  } else if (!opportunity.skills || opportunity.skills.length === 0) {
    score += 40; // No skills required, free points
  }

  // Role overlap (20%)
  if (userProfile.preferredRoles && userProfile.preferredRoles.length > 0 && opportunity.title) {
    const titleLower = opportunity.title.toLowerCase();
    const roleMatch = userProfile.preferredRoles.some(role => titleLower.includes(role.toLowerCase()));
    if (roleMatch) score += 20;
  }

  // Type preference (15%)
  if (userProfile.preferredOpportunityTypes && userProfile.preferredOpportunityTypes.length > 0 && opportunity.opportunityType) {
    if (userProfile.preferredOpportunityTypes.includes(opportunity.opportunityType)) {
      score += 15;
    }
  }

  // Location/Remote (10%)
  let locationMatch = false;
  if (opportunity.isRemote) {
    locationMatch = true;
  } else if (userProfile.preferredLocations && userProfile.preferredLocations.length > 0 && opportunity.location) {
    const oppLocLower = opportunity.location.toLowerCase();
    locationMatch = userProfile.preferredLocations.some(loc => oppLocLower.includes(loc.toLowerCase()));
  }
  if (locationMatch) score += 10;

  // Experience level (10%)
  if (userProfile.experienceLevel && opportunity.experienceLevel) {
    if (userProfile.experienceLevel === opportunity.experienceLevel) {
      score += 10;
    } else if (
      (userProfile.experienceLevel === 'Mid' && opportunity.experienceLevel === 'Entry') ||
      (userProfile.experienceLevel === 'Senior' && ['Entry', 'Mid'].includes(opportunity.experienceLevel))
    ) {
      // Overqualified but acceptable
      score += 5;
    }
  }

  // Interests (5%)
  if (userProfile.interests && userProfile.interests.length > 0 && opportunity.description) {
    const descLower = opportunity.description.toLowerCase();
    const interestMatch = userProfile.interests.some(interest => descLower.includes(interest.toLowerCase()));
    if (interestMatch) score += 5;
  }

  return {
    matchScore: Math.round(score),
    matchingSkills,
    missingSkills
  };
};

module.exports = calculateOpportunityMatch;

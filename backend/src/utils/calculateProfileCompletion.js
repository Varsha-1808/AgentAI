const calculateProfileCompletion = (profile) => {
  let score = 0;
  const fields = [
    'headline', 'bio', 'phone', 'location', 'education', 
    'institution', 'graduationYear', 'experienceLevel', 'yearsOfExperience',
    'careerGoals', 'linkedinUrl', 'githubUrl', 'portfolioUrl'
  ];
  
  const arrayFields = ['preferredRoles', 'preferredLocations', 'preferredOpportunityTypes', 'skills', 'interests'];
  
  const totalFields = fields.length + arrayFields.length;
  let filledFields = 0;

  fields.forEach(field => {
    if (profile[field]) filledFields++;
  });

  arrayFields.forEach(field => {
    if (profile[field] && profile[field].length > 0) filledFields++;
  });

  score = Math.round((filledFields / totalFields) * 100);
  return score;
};

module.exports = calculateProfileCompletion;

const calculateOpportunityMatch = require('../utils/calculateOpportunityMatch');
const parseGeminiJson = require('../utils/parseGeminiJson');

const generateRecommendations = async (userProfile, opportunities) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `
        You are an expert career agent. Given the user profile and a list of opportunities, evaluate the match for each opportunity.
        Return a JSON array of recommendation objects. Each object MUST have:
        - opportunityId (string, matching the opportunity _id)
        - matchScore (number 0-100)
        - matchingSkills (array of strings)
        - missingSkills (array of strings)
        - reasons (array of 2-4 strings explaining why it's a good match)
        - nextSteps (array of 3 strings for what the user should do next)
        
        User Profile:
        ${JSON.stringify(userProfile)}
        
        Opportunities:
        ${JSON.stringify(opportunities.map(o => ({ _id: o._id || o.id, title: o.title, description: o.description, skills: o.skills, requirements: o.requirements })))}
      `;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        throw new Error('Gemini API call failed');
      }

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      
      const parsedRecommendations = parseGeminiJson(responseText);
      
      return parsedRecommendations.map(rec => {
        const oppId = rec.opportunityId;
        const opportunity = opportunities.find(o => (o._id || o.id).toString() === oppId);
        return {
          opportunity: opportunity,
          matchScore: rec.matchScore,
          matchingSkills: rec.matchingSkills,
          missingSkills: rec.missingSkills,
          reasons: rec.reasons,
          nextSteps: rec.nextSteps
        };
      }).filter(rec => rec.opportunity);

    } catch (error) {
      console.error('Gemini AI failed, falling back to local mode:', error);
      // Fallback to local
    }
  }

  // Local Mode
  return opportunities.map(opp => {
    const { matchScore, matchingSkills, missingSkills } = calculateOpportunityMatch(userProfile, opp);
    
    const reasons = [];
    if (matchingSkills.length > 0) reasons.push(`Your skills in ${matchingSkills.slice(0, 2).join(', ')} align well with the requirements.`);
    if (userProfile.experienceLevel === opp.experienceLevel) reasons.push(`Your experience level (${userProfile.experienceLevel}) matches the role.`);
    reasons.push(`This ${opp.opportunityType} is a great step toward your career goals.`);

    const nextSteps = [
      `Review the full description for ${opp.title}`,
      missingSkills.length > 0 ? `Brush up on ${missingSkills[0]}` : 'Update your resume with your latest achievements',
      'Prepare a tailored cover letter'
    ];

    return {
      opportunity: opp,
      matchScore,
      matchingSkills,
      missingSkills,
      reasons,
      nextSteps
    };
  });
};

module.exports = {
  generateRecommendations
};

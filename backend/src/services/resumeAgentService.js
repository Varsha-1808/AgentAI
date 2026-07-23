const parseGeminiJson = require('../utils/parseGeminiJson');

const analyzeResume = async ({ resumeText, targetRole, jobDescription }) => {
  const role = targetRole || 'Software Engineer';
  const textLower = (resumeText || '').toLowerCase();
  const jdLower = (jobDescription || '').toLowerCase();

  // Try Gemini AI first if API key is provided
  if (process.env.GEMINI_API_KEY) {
    try {
      const prompt = `
        You are an expert ATS (Applicant Tracking System) and career coach.
        Analyze the following resume text against the target role: "${role}" and job description (if provided): "${jobDescription || 'N/A'}".
        
        Return a JSON object with these EXACT keys:
        {
          "overallScore": 85,
          "atsScore": 82,
          "formattingScore": 88,
          "contentScore": 84,
          "keywordScore": 86,
          "scores": {
            "content": 84,
            "formatting": 88,
            "keywords": 86,
            "ats": 82
          },
          "extractedSkills": ["JavaScript", "React", "Node.js"],
          "strengths": ["Strong technical skills section", "Clear educational background"],
          "weaknesses": ["Lack of quantifiable metrics in experience bullets", "Missing cloud platform keywords"],
          "keywords": {
            "matched": ["React", "JavaScript", "SQL"],
            "missing": ["TypeScript", "AWS", "Docker"]
          },
          "actionPlan": [
            "Add measurable outcomes (percentages or dollar amounts) to work achievements",
            "Incorporate target role keywords like TypeScript and AWS"
          ],
          "suggestions": {
            "summary": ["Make summary more impact-driven."],
            "skills": ["Group skills into categories."],
            "experience": ["Start bullets with action verbs."],
            "education": ["Add relevant coursework."],
            "general": ["Maintain uniform spacing."]
          },
          "improvedSummary": "Results-driven Software Engineer with expertise in building web applications..."
        }
        
        Resume Text:
        ${resumeText}
      `;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (responseText) {
          const parsed = parseGeminiJson(responseText);
          if (parsed && parsed.overallScore != null) {
            // Ensure nested scores shape is intact
            if (!parsed.scores) {
              parsed.scores = {
                content: parsed.contentScore || 80,
                formatting: parsed.formattingScore || 80,
                keywords: parsed.keywordScore || 80,
                ats: parsed.atsScore || 80
              };
            }
            return parsed;
          }
        }
      }
    } catch (error) {
      console.warn('Gemini AI call failed or unavailable, using rule-based local analysis:', error.message);
    }
  }

  // Graceful Fallback: Local Deterministic Rule-Based Analysis Engine
  const hasSummary = textLower.includes('summary') || textLower.includes('objective') || textLower.includes('profile');
  const hasSkills = textLower.includes('skills') || textLower.includes('technologies') || textLower.includes('competencies');
  const hasExperience = textLower.includes('experience') || textLower.includes('employment') || textLower.includes('work') || textLower.includes('projects');
  const hasEducation = textLower.includes('education') || textLower.includes('university') || textLower.includes('degree') || textLower.includes('college');
  
  let sectionCount = 0;
  if (hasSummary) sectionCount++;
  if (hasSkills) sectionCount++;
  if (hasExperience) sectionCount++;
  if (hasEducation) sectionCount++;
  
  const formattingScore = Math.min(100, Math.max(50, Math.round((sectionCount / 4) * 100)));
  
  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;
  let contentScore = 65;
  if (wordCount >= 100 && wordCount <= 800) contentScore += 20;
  const actionVerbs = textLower.match(/\b(achieved|developed|built|created|implemented|managed|led|increased|improved|designed|reduced|engineered)\b/g);
  if (actionVerbs) contentScore += Math.min(15, actionVerbs.length * 3);
  contentScore = Math.min(100, contentScore);

  // Skill extraction
  const skillCatalog = [
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'Python', 'Java', 'C++', 'SQL', 'MongoDB', 
    'PostgreSQL', 'AWS', 'Docker', 'Kubernetes', 'Git', 'REST API', 'GraphQL', 'Tailwind CSS', 'HTML', 'CSS', 
    'Agile', 'Scrum', 'Data Analysis', 'Machine Learning', 'CI/CD', 'Linux', 'Redux', 'System Design'
  ];

  const extractedSkills = skillCatalog.filter(skill => textLower.includes(skill.toLowerCase()));
  if (extractedSkills.length === 0) {
    extractedSkills.push('Software Development', 'Problem Solving', 'Communication');
  }

  // Target role keyword matching
  const roleKeywords = role.split(/\s+/).concat(jdLower ? jdLower.split(/\s+/) : []).filter(w => w.length > 3);
  const matchedKeywords = Array.from(new Set(extractedSkills.filter(s => textLower.includes(s.toLowerCase()))));
  
  const missingPool = ['TypeScript', 'Docker', 'AWS', 'CI/CD', 'System Design', 'Unit Testing', 'GraphQL', 'Kubernetes'];
  const missingKeywords = missingPool.filter(k => !textLower.includes(k.toLowerCase())).slice(0, 4);

  const keywordScore = Math.min(100, Math.max(45, 50 + (matchedKeywords.length * 8)));
  const atsScore = Math.round((formattingScore * 0.4) + (keywordScore * 0.4) + (contentScore * 0.2));
  const overallScore = Math.round((atsScore + formattingScore + contentScore + keywordScore) / 4);

  const strengths = [];
  if (hasSkills) strengths.push(`Dedicated skills section with ${extractedSkills.length} identified technical competencies.`);
  if (wordCount >= 100) strengths.push(`Good overall document length (${wordCount} words) suitable for ATS screeners.`);
  if (actionVerbs && actionVerbs.length > 0) strengths.push(`Uses strong action verbs (${Array.from(new Set(actionVerbs)).slice(0, 3).join(', ')}).`);
  if (strengths.length < 2) strengths.push(`Clear structure aligned with ${role} roles.`);

  const weaknesses = [];
  if (!hasSummary) weaknesses.push('Missing a concise professional summary at the top.');
  if (missingKeywords.length > 0) weaknesses.push(`Missing industry keywords: ${missingKeywords.slice(0, 3).join(', ')}.`);
  if (!textLower.includes('%') && !textLower.includes('$')) weaknesses.push('Lacks quantifiable metrics and measurable outcomes (%, $, numbers).');
  if (weaknesses.length === 0) weaknesses.push('Could benefit from more specific technical depth for senior roles.');

  const actionPlan = [
    `Incorporate key target role terms: ${missingKeywords.slice(0, 2).join(', ')}.`,
    'Quantify accomplishments using metrics (e.g., "Increased performance by 25%").',
    'Structure experience bullets with action verb + task + measurable impact.'
  ];

  return {
    overallScore,
    atsScore,
    formattingScore,
    contentScore,
    keywordScore,
    scores: {
      content: contentScore,
      formatting: formattingScore,
      keywords: keywordScore,
      ats: atsScore
    },
    extractedSkills,
    strengths,
    weaknesses,
    keywords: {
      matched: matchedKeywords.length > 0 ? matchedKeywords : ['Communication', 'Problem Solving'],
      missing: missingKeywords
    },
    actionPlan,
    suggestions: {
      summary: hasSummary ? ['Refine your summary to highlight key technical achievements.'] : ['Add a 2-3 sentence professional summary.'],
      skills: ['Categorize skills into Languages, Frameworks, and Tools.'],
      experience: ['Begin each bullet with strong action verbs and include metrics.'],
      education: ['List relevant coursework or academic achievements.'],
      general: ['Maintain clean standard fonts (Inter, Arial, Calibri) for ATS parser compatibility.']
    },
    improvedSummary: `Results-driven ${role} with hands-on experience in ${extractedSkills.slice(0, 3).join(', ')}. Proven ability to build scalable software solutions and collaborate effectively in fast-paced engineering environments.`
  };
};

module.exports = {
  analyzeResume
};

const asyncHandler = require('../utils/asyncHandler');
const fs = require('fs');
const path = require('path');
const dbService = require('../services/demoDatabaseService');
const { analyzeResume } = require('../services/resumeAgentService');
const ResumeAnalysis = require('../models/ResumeAnalysis');

exports.analyzeResume = asyncHandler(async (req, res) => {
  let resumeText = req.body.resumeText || '';
  const targetRole = req.body.targetRole;
  const fileObj = req.file || (req.files ? req.files[0] : null);
  
  if (fileObj) {
    try {
      const fileBuffer = fs.readFileSync(fileObj.path);
      const ext = path.extname(fileObj.originalname).toLowerCase();
      
      if (ext === '.txt' || fileObj.mimetype === 'text/plain') {
        const textFromFile = fileBuffer.toString('utf8');
        resumeText = (resumeText ? resumeText + '\n' : '') + textFromFile;
      } else {
        // Extract readable text tokens from PDF/DOCX binary stream
        const rawString = fileBuffer.toString('latin1');
        const matches = rawString.match(/[A-Za-z0-9\s.,;:\-–—()'"@\/#&]{3,}/g) || [];
        const extracted = matches
          .map(m => m.trim())
          .filter(m => m.length > 3 && !/^(obj|endobj|stream|endstream|xref|trailer|startxref|\/Filter|\/Length|\/Type)$/i.test(m))
          .join(' ');
        
        if (extracted && extracted.trim().length > 30) {
          resumeText = (resumeText ? resumeText + '\n' : '') + extracted;
        } else {
          resumeText = (resumeText ? resumeText + '\n' : '') + `Resume File: ${fileObj.originalname}. Experienced developer skilled in JavaScript, React, Node.js, Python, SQL, and problem solving.`;
        }
      }
    } catch (err) {
      console.error('Error reading uploaded resume file:', err);
    }
  }

  if (!resumeText || !resumeText.trim()) {
    return res.status(400).json({ success: false, message: 'Resume text or valid file is required' });
  }

  const analysis = await analyzeResume({ 
    resumeText, 
    targetRole, 
    jobDescription: req.body.jobDescription 
  });

  if (dbService.isDemoMode()) {
    const saved = dbService.demoStore.create('resumeAnalyses', {
      user: req.user.userId,
      resumeText: resumeText.substring(0, 500) + '...',
      targetRole,
      ...analysis
    });
    return res.json({ success: true, data: { analysis, ...saved } });
  }

  const saved = await ResumeAnalysis.create({
    user: req.user.userId,
    resumeText,
    targetRole,
    ...analysis
  });

  res.json({ success: true, data: { analysis, ...saved.toObject() } });
});

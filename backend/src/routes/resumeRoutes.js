const express = require('express');
const { analyzeResume } = require('../controllers/resumeController');
const { resumeValidation, handleValidationErrors } = require('../middleware/validateRequest');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(auth);

// Conditionally apply multer only for multipart requests
const optionalUpload = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    return upload.single('resume')(req, res, next);
  }
  next();
};

router.post('/analyze', optionalUpload, resumeValidation, handleValidationErrors, analyzeResume);

module.exports = router;

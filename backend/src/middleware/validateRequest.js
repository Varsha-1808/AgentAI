const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => err.msg)
    });
  }
  next();
};

const registerValidation = [
  body('name', 'Name is required').notEmpty(),
  body('email', 'Please include a valid email').isEmail(),
  body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
];

const loginValidation = [
  body('email', 'Please include a valid email').isEmail(),
  body('password', 'Password is required').exists()
];

const profileValidation = [
  body('headline').optional().isString(),
  body('experienceLevel').optional().isIn(['Entry', 'Mid', 'Senior']),
  body('yearsOfExperience').optional().isNumeric()
];

const opportunityValidation = [
  body('title', 'Title is required').notEmpty(),
  body('organization', 'Organization is required').notEmpty(),
  body('description', 'Description is required').notEmpty(),
  body('opportunityType', 'Valid opportunity type is required').isIn(['Job', 'Internship', 'Scholarship', 'Hackathon', 'Graduate Program'])
];

const applicationValidation = [
  body().custom((body) => {
    if (!body.opportunityId && !body.opportunity) {
      throw new Error('Opportunity ID is required');
    }
    return true;
  }),
  body('status').optional().isIn(['Saved', 'Applied', 'Under Review', 'Shortlisted', 'Assessment', 'Interview', 'Accepted', 'Offer', 'Rejected', 'Withdrawn'])
];

const resumeValidation = [
  body('resumeText').optional().isString(),
  body('targetRole').optional().isString()
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  profileValidation,
  opportunityValidation,
  applicationValidation,
  resumeValidation
};

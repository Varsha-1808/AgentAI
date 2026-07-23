const express = require('express');
const { 
  getOpportunities, 
  getOpportunity, 
  createOpportunity, 
  updateOpportunity, 
  deleteOpportunity 
} = require('../controllers/opportunityController');
const { opportunityValidation, handleValidationErrors } = require('../middleware/validateRequest');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

router.get('/', getOpportunities);
router.get('/:id', getOpportunity);

// Admin only routes
router.use(auth, admin);
router.post('/', opportunityValidation, handleValidationErrors, createOpportunity);
router.put('/:id', opportunityValidation, handleValidationErrors, updateOpportunity);
router.delete('/:id', deleteOpportunity);

module.exports = router;

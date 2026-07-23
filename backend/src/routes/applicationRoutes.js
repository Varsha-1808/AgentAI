const express = require('express');
const { 
  getApplications, 
  createApplication, 
  updateApplication, 
  deleteApplication 
} = require('../controllers/applicationController');
const { applicationValidation, handleValidationErrors } = require('../middleware/validateRequest');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', getApplications);
router.post('/', applicationValidation, handleValidationErrors, createApplication);
router.patch('/:id', updateApplication);
router.delete('/:id', deleteApplication);

module.exports = router;

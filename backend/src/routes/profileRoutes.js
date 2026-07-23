const express = require('express');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { profileValidation, handleValidationErrors } = require('../middleware/validateRequest');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/me', getProfile);
router.put('/me', profileValidation, handleValidationErrors, updateProfile);

module.exports = router;

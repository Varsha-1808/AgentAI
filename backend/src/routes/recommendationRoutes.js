const express = require('express');
const { generateRecommendations, getRecommendations } = require('../controllers/recommendationController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.post('/generate', generateRecommendations);
router.get('/', getRecommendations);

module.exports = router;

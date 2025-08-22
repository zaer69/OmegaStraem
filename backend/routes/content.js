const express = require('express');
const contentController = require('../controllers/contentController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', contentController.getAllContent);
router.get('/featured', contentController.getFeaturedContent);
router.get('/search', contentController.searchContent);
router.get('/:id', contentController.getContentById);

module.exports = router;
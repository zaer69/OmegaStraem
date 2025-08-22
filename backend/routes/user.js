const express = require('express');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth); // All routes below require authentication

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.get('/watchlist', userController.getWatchlist);
router.post('/watchlist', userController.addToWatchlist);
router.delete('/watchlist/:contentId', userController.removeFromWatchlist);

module.exports = router;
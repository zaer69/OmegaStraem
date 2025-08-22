const express = require('express');
const router = express.Router();
const authRoutes = require('./auth');
const contentRoutes = require('./content');
const userRoutes = require('./user');

// @route   GET /api/health
// @desc    Vérifier l'état de l'API
// @access  Public
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API StreamVision est en ligne',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Routes d'authentification
router.use('/auth', authRoutes);

// Routes de contenu
router.use('/content', contentRoutes);

// Routes utilisateur
router.use('/user', userRoutes);

// Gestion des routes non trouvées
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} non trouvée`
  });
});

module.exports = router;
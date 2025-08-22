const { body, validationResult } = require('express-validator');

// Middleware pour gérer les erreurs de validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Données invalides',
      errors: errors.array().map(error => ({
        field: error.param,
        message: error.msg,
        value: error.value
      }))
    });
  }
  
  next();
};

// Validation pour l'inscription
const validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Veuillez fournir un email valide')
    .isLength({ max: 255 })
    .withMessage('L\'email ne doit pas dépasser 255 caractères'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .isLength({ max: 128 })
    .withMessage('Le mot de passe ne doit pas dépasser 128 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),
  
  handleValidationErrors
];

// Validation pour la connexion
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Veuillez fournir un email valide'),
  
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est requis'),
  
  handleValidationErrors
];

// Validation pour la création de contenu
const validateContent = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Le titre est requis')
    .isLength({ min: 1, max: 255 })
    .withMessage('Le titre doit contenir entre 1 et 255 caractères'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('La description ne doit pas dépasser 1000 caractères'),
  
  body('embed_url')
    .isURL()
    .withMessage('Veuillez fournir une URL valide')
    .matches(/youtube\.com|youtu\.be|vimeo\.com|dailymotion\.com/)
    .withMessage('URL embed non supportée'),
  
  body('type')
    .isIn(['film', 'série', 'documentaire', 'animation'])
    .withMessage('Type de contenu non valide'),
  
  body('image')
    .optional()
    .isURL()
    .withMessage('Veuillez fournir une URL d\'image valide'),
  
  handleValidationErrors
];

// Validation pour les requêtes de liste
const validateList = [
  body('contentId')
    .notEmpty()
    .withMessage('L\'ID du contenu est requis')
    .isMongoId()
    .withMessage('ID de contenu invalide'),
  
  handleValidationErrors
];

// Validation des paramètres ID
const validateId = [
  body('id')
    .isMongoId()
    .withMessage('ID invalide'),
  
  handleValidationErrors
];

// Sanitization des données
const sanitizeData = [
  body('email').normalizeEmail(),
  body('title').trim().escape(),
  body('description').trim().escape(),
  body('*').escape(),
  
  (req, res, next) => {
    // Nettoyer les données de requête
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    }
    next();
  }
];

// Validation des query parameters
const validateQuery = [
  (req, res, next) => {
    const { limit, page } = req.query;
    
    if (limit && (isNaN(limit) || limit < 1 || limit > 100)) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre limit doit être entre 1 et 100'
      });
    }
    
    if (page && (isNaN(page) || page < 1)) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre page doit être un nombre positif'
      });
    }
    
    next();
  }
];

module.exports = {
  validateRegister,
  validateLogin,
  validateContent,
  validateList,
  validateId,
  sanitizeData,
  validateQuery,
  handleValidationErrors
};
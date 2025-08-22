// Middleware de gestion d'erreurs global
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('Erreur:', err);

  // Erreur MongoDB Bad ObjectID
  if (err.name === 'CastError') {
    const message = 'Ressource non trouvée';
    error = {
      success: false,
      message,
      statusCode: 404
    };
  }

  // Erreur de duplication MongoDB
  if (err.code === 11000) {
    const message = 'Une ressource avec cette valeur existe déjà';
    error = {
      success: false,
      message,
      statusCode: 400
    };
  }

  // Erreur de validation MongoDB
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      success: false,
      message,
      statusCode: 400
    };
  }

  // Erreur JWT
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token JWT invalide';
    error = {
      success: false,
      message,
      statusCode: 401
    };
  }

  // Token JWT expiré
  if (err.name === 'TokenExpiredError') {
    const message = 'Token JWT expiré';
    error = {
      success: false,
      message,
      statusCode: 401
    };
  }

  // Erreur par défaut
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Erreur serveur interne',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// Middleware pour les routes non trouvées
const notFound = (req, res, next) => {
  const error = new Error(`Route non trouvée - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Wrapper async pour éviter les try/catch
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  notFound,
  asyncHandler
};
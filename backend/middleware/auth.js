const jwt = require('jsonwebtoken');

/**
 * Verifies the Bearer token on protected routes and attaches the
 * decoded user identity to req.user. Every downstream controller relies
 * on req.user.id to scope database queries to the authenticated user,
 * which is what enforces per-user data isolation.
 */
function requireAuth(req, res, next) {
  const authHeader = req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. Missing or malformed token.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = requireAuth;

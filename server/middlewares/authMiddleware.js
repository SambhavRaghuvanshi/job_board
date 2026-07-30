import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'careerhub_secret_key_2026_jwt');

      req.user = await User.findById(decoded.id).select('+isBlocked');

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found or deleted.' });
      }

      if (req.user.isBlocked) {
        return res.status(403).json({ success: false, message: 'Your account is blocked. Access denied.' });
      }

      next();
    } catch (error) {
      console.error('JWT verification error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, invalid token.' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, token missing.' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'unauthenticated'}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};

import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

interface JWTPayload {
  userId: number;
  phone?: string;
  email?: string;
}

export const authenticateToken: RequestHandler = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as JWTPayload;
    (req as any).userId = decoded.userId;
    (req as any).userPhone = decoded.phone;
    (req as any).userEmail = decoded.email;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const optionalAuth: RequestHandler = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as JWTPayload;
      (req as any).userId = decoded.userId;
      (req as any).userPhone = decoded.phone;
      (req as any).userEmail = decoded.email;
    } catch (error) {
      // Token is invalid, but we continue without authentication
    }
  }

  next();
};

import jwt from 'jsonwebtoken';
export function requireAdmin(req, res, next) {
  try {
    jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ message: 'Please sign in' }); }
}

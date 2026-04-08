const jwt  = require('jsonwebtoken');
const { queryOne } = require('../db');

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer '))
      return res.status(401).json({ error: 'No token provided' });

    const token   = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await queryOne(
      'SELECT id, name, email, phone, login_type, is_suspended FROM users WHERE id = ?',
      [decoded.userId]
    );
    if (!user) return res.status(401).json({ error: 'User not found' });

    if (user.is_suspended)
      return res.status(403).json({
        error:   'Account suspended',
        message: 'Your account has been suspended due to repeated fake langar reports.',
      });

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError')  return res.status(401).json({ error: 'Invalid token' });
    if (err.name === 'TokenExpiredError')  return res.status(401).json({ error: 'Token expired' });
    console.error('Auth middleware:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

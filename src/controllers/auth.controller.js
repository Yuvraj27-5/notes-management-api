const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { dbGet, dbRun } = require('../config/database');

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );

  // Store refresh token in DB
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  dbRun(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
    [user.id, refreshToken, expiresAt.toISOString()]
  );

  return { accessToken, refreshToken };
};

const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // Check uniqueness
    const existingEmail = User.findByEmail(email);
    if (existingEmail) {
      return res.status(409).json({ success: false, error: 'Email already registered.' });
    }

    const existingUsername = User.findByUsername(username);
    if (existingUsername) {
      return res.status(409).json({ success: false, error: 'Username already taken.' });
    }

    // Public registration must never grant privileged roles. Admin accounts
    // should be provisioned through a trusted, out-of-band process.
    const user = await User.create({ username, email, password, role: 'user' });

    const { accessToken, refreshToken } = generateTokens(user);

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        user: { id: user.id, username: user.username, email: user.email, role: user.role },
        accessToken,
        refreshToken
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const validPassword = await User.verifyPassword(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: { id: user.id, username: user.username, email: user.email, role: user.role },
        accessToken,
        refreshToken
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

const refreshToken = (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, error: 'Refresh token required.' });
    }

    const stored = dbGet(
      'SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > CURRENT_TIMESTAMP',
      [token]
    );
    if (!stored) {
      return res.status(401).json({ success: false, error: 'Invalid or expired refresh token.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found.' });
    }

    // Rotate: delete old, issue new
    dbRun('DELETE FROM refresh_tokens WHERE token = ?', [token]);
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    res.json({
      success: true,
      data: { accessToken, refreshToken: newRefreshToken }
    });
  } catch (err) {
    res.status(401).json({ success: false, error: 'Invalid refresh token.' });
  }
};

const logout = (req, res) => {
  const { refreshToken: token } = req.body;
  if (token) {
    dbRun('DELETE FROM refresh_tokens WHERE token = ?', [token]);
  }
  res.json({ success: true, message: 'Logged out successfully.' });
};

const me = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

module.exports = { register, login, refreshToken, logout, me };

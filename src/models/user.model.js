const { dbGet, dbRun, dbAll } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create({ username, email, password, role = 'user' }) {
    const hashedPassword = await bcrypt.hash(password, 12);
    const id = dbRun(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role]
    );
    return this.findById(id);
  }

  static findById(id) {
    return dbGet('SELECT id, username, email, role, created_at FROM users WHERE id = ?', [id]);
  }

  static findByEmail(email) {
    return dbGet('SELECT * FROM users WHERE email = ?', [email]);
  }

  static findByUsername(username) {
    return dbGet('SELECT * FROM users WHERE username = ?', [username]);
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;

const { dbGet, dbRun, dbAll } = require('../config/database');

class Note {
  static create({ title, content, user_id }) {
    const id = dbRun(
      'INSERT INTO notes (title, content, user_id) VALUES (?, ?, ?)',
      [title, content, user_id]
    );
    return this.findById(id);
  }

  static findById(id) {
    return dbGet(`
      SELECT n.*, u.username as author 
      FROM notes n 
      JOIN users u ON n.user_id = u.id 
      WHERE n.id = ?
    `, [id]);
  }

  static findByUser(user_id, { page = 1, limit = 10, search = '' } = {}) {
    const offset = (page - 1) * limit;
    const searchParam = `%${search}%`;

    const notes = dbAll(`
      SELECT n.*, u.username as author 
      FROM notes n 
      JOIN users u ON n.user_id = u.id 
      WHERE n.user_id = ? AND n.title LIKE ?
      ORDER BY n.created_at DESC
      LIMIT ? OFFSET ?
    `, [user_id, searchParam, limit, offset]);

    const countRow = dbAll(
      'SELECT COUNT(*) as total FROM notes WHERE user_id = ? AND title LIKE ?',
      [user_id, searchParam]
    );
    const total = countRow[0]?.total || 0;

    return {
      notes,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static findAll({ page = 1, limit = 10, search = '' } = {}) {
    const offset = (page - 1) * limit;
    const searchParam = `%${search}%`;

    const notes = dbAll(`
      SELECT n.*, u.username as author 
      FROM notes n 
      JOIN users u ON n.user_id = u.id 
      WHERE n.title LIKE ?
      ORDER BY n.created_at DESC
      LIMIT ? OFFSET ?
    `, [searchParam, limit, offset]);

    const countRow = dbAll(
      'SELECT COUNT(*) as total FROM notes WHERE title LIKE ?',
      [searchParam]
    );
    const total = countRow[0]?.total || 0;

    return {
      notes,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static update(id, { title, content }) {
    dbRun(
      'UPDATE notes SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, content, id]
    );
    return this.findById(id);
  }

  static delete(id) {
    dbRun('DELETE FROM notes WHERE id = ?', [id]);
    return true;
  }
}

module.exports = Note;

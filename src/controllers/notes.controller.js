const Note = require('../models/note.model');

// GET /notes - list notes for current user (or all if admin)
const getAllNotes = (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';

    let result;
    if (req.user.role === 'admin') {
      result = Note.findAll({ page, limit, search });
    } else {
      result = Note.findByUser(req.user.id, { page, limit, search });
    }

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Get notes error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

// GET /notes/:id
const getNoteById = (req, res) => {
  try {
    const note = Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found.' });
    }

    if (req.user.role !== 'admin' && note.user_id !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Access denied. This note belongs to another user.' });
    }

    res.json({ success: true, data: { note } });
  } catch (err) {
    console.error('Get note error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

// POST /notes
const createNote = (req, res) => {
  try {
    const { title, content } = req.body;
    const note = Note.create({ title, content, user_id: req.user.id });

    res.status(201).json({
      success: true,
      message: 'Note created successfully.',
      data: { note }
    });
  } catch (err) {
    console.error('Create note error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

// PUT /notes/:id
const updateNote = (req, res) => {
  try {
    const note = Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found.' });
    }

    if (note.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Access denied. You can only edit your own notes.' });
    }

    const { title, content } = req.body;
    const updated = Note.update(req.params.id, { title, content });

    res.json({
      success: true,
      message: 'Note updated successfully.',
      data: { note: updated }
    });
  } catch (err) {
    console.error('Update note error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

// DELETE /notes/:id
const deleteNote = (req, res) => {
  try {
    const note = Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found.' });
    }

    // Regular users can only delete their own notes; admins can delete any
    if (req.user.role !== 'admin' && note.user_id !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Access denied. You can only delete your own notes.' });
    }

    Note.delete(req.params.id);

    res.json({ success: true, message: 'Note deleted successfully.' });
  } catch (err) {
    console.error('Delete note error:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

module.exports = { getAllNotes, getNoteById, createNote, updateNote, deleteNote };

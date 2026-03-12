const express = require('express');
const router = express.Router();
const { getAllNotes, getNoteById, createNote, updateNote, deleteNote } = require('../controllers/notes.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { noteValidation, paginationValidation } = require('../middleware/validation.middleware');

// All notes routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /notes:
 *   get:
 *     summary: Get all notes (own notes for users, all notes for admins)
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', paginationValidation, getAllNotes);

/**
 * @swagger
 * /notes/{id}:
 *   get:
 *     summary: Get a specific note by ID
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', getNoteById);

/**
 * @swagger
 * /notes:
 *   post:
 *     summary: Create a new note
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', noteValidation, createNote);

/**
 * @swagger
 * /notes/{id}:
 *   put:
 *     summary: Update a note
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', noteValidation, updateNote);

/**
 * @swagger
 * /notes/{id}:
 *   delete:
 *     summary: Delete a note
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', deleteNote);

module.exports = router;

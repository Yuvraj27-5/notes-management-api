const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Notes Management API',
      version: '1.0.0',
      description: 'A secure REST API for managing personal notes with JWT authentication and Role-Based Access Control (RBAC).',
      contact: {
        name: 'API Support',
        email: 'support@notesapi.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Local Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token: Bearer <token>'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            username: { type: 'string', example: 'johndoe' },
            email: { type: 'string', example: 'john@example.com' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            created_at: { type: 'string', example: '2024-01-01 10:00:00' }
          }
        },
        Note: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'My First Note' },
            content: { type: 'string', example: 'This is my note content.' },
            user_id: { type: 'integer', example: 1 },
            author: { type: 'string', example: 'johndoe' },
            created_at: { type: 'string', example: '2024-01-01 10:00:00' },
            updated_at: { type: 'string', example: '2024-01-01 12:00:00' }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: { type: 'string', minLength: 3, maxLength: 30, example: 'johndoe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', minLength: 6, example: 'secret123' },
            role: { type: 'string', enum: ['user', 'admin'], default: 'user', example: 'user' }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', example: 'secret123' }
          }
        },
        NoteRequest: {
          type: 'object',
          required: ['title', 'content'],
          properties: {
            title: { type: 'string', example: 'My Note Title' },
            content: { type: 'string', example: 'Note content goes here.' }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Login successful.' },
            data: {
              type: 'object',
              properties: {
                user: { '$ref': '#/components/schemas/User' },
                accessToken: { type: 'string', example: 'eyJhbGci...' },
                refreshToken: { type: 'string', example: 'eyJhbGci...' }
              }
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string', example: 'Error message here.' }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string', example: 'Validation failed' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Must be a valid email address' }
                }
              }
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            total: { type: 'integer', example: 25 },
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 10 },
            totalPages: { type: 'integer', example: 3 }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints — register, login, logout, token refresh' },
      { name: 'Notes', description: 'Notes CRUD — create, read, update, delete notes' }
    ],
    paths: {
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/RegisterRequest' } } }
          },
          responses: {
            201: { description: 'User registered successfully' },
            409: { description: 'Email or username already exists' },
            422: { description: 'Validation error' }
          }
        }
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login user',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/LoginRequest' } } }
          },
          responses: {
            200: { description: 'Login successful' },
            401: { description: 'Invalid credentials' },
            422: { description: 'Validation error' }
          }
        }
      },
      '/auth/refresh': {
        post: {
          tags: ['Auth'],
          summary: 'Refresh access token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['refreshToken'],
                  properties: { refreshToken: { type: 'string', example: 'eyJhbGci...' } }
                }
              }
            }
          },
          responses: {
            200: { description: 'New tokens issued' },
            401: { description: 'Invalid or expired refresh token' }
          }
        }
      },
      '/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Logout user',
          requestBody: {
            required: false,
            content: { 'application/json': { schema: { type: 'object', properties: { refreshToken: { type: 'string' } } } } }
          },
          responses: { 200: { description: 'Logged out successfully' } }
        }
      },
      '/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current user profile',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'User profile returned' },
            401: { description: 'Unauthorized' }
          }
        }
      },
      '/notes': {
        get: {
          tags: ['Notes'],
          summary: 'Get all notes (paginated + searchable)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by title' }
          ],
          responses: {
            200: { description: 'List of notes with pagination' },
            401: { description: 'Unauthorized' }
          }
        },
        post: {
          tags: ['Notes'],
          summary: 'Create a new note',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/NoteRequest' } } }
          },
          responses: {
            201: { description: 'Note created' },
            401: { description: 'Unauthorized' },
            422: { description: 'Validation error' }
          }
        }
      },
      '/notes/{id}': {
        get: {
          tags: ['Notes'],
          summary: 'Get a note by ID',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Note found' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'Note not found' }
          }
        },
        put: {
          tags: ['Notes'],
          summary: 'Update a note',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/NoteRequest' } } }
          },
          responses: {
            200: { description: 'Note updated' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'Not found' }
          }
        },
        delete: {
          tags: ['Notes'],
          summary: 'Delete a note',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Note deleted' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'Not found' }
          }
        }
      }
    }
  },
  apis: []
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
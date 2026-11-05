# 📝 Notes Management API

A secure REST API for managing personal notes with JWT authentication and Role-Based Access Control (RBAC).

## 🚀 Live Demo

| | Link |
|---|---|
| 📚 **Swagger Docs** (Test all APIs here) | [Click Here](https://notes-management-api-production.up.railway.app/api-docs) |
| ❤️ **Health Check** | [Click Here](https://notes-management-api-production.up.railway.app/health) |
| 🌐 **Base URL** | https://notes-management-api-production.up.railway.app |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | SQLite (via sql.js) |
| Auth | JWT (Access + Refresh Tokens) |
| Validation | express-validator |
| Password Hashing | bcryptjs |
| API Docs | Swagger / OpenAPI |

---

## 📸 Screenshots

### ✅ Server Start & Database Connection
![Server Start](screenshots/server-start.png)

### 🌐 Health Check
![Health Check](screenshots/health.png)

### 📚 Swagger API Documentation
![Swagger Docs](screenshots/swagger.png)

---

## 📁 Project Structure

```
notes-api/
├── screenshots/                      # Project screenshots
├── src/
│   ├── config/
│   │   ├── database.js               # SQLite DB init & helpers
│   │   └── swagger.js                # Swagger config
│   ├── controllers/
│   │   ├── auth.controller.js        # Login/Register logic
│   │   └── notes.controller.js       # Notes CRUD logic
│   ├── middleware/
│   │   ├── auth.middleware.js        # JWT verification
│   │   └── validation.middleware.js  # Input validation
│   ├── models/
│   │   ├── user.model.js             # User DB queries
│   │   └── note.model.js             # Notes DB queries
│   └── routes/
│       ├── auth.routes.js            # Auth endpoints
│       └── notes.routes.js           # Notes endpoints
├── data/                             # SQLite database (auto-created)
├── .env.example                      # Environment variables template
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── index.js                          # App entry point
├── package.json
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v16+ installed
- npm installed

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/notes-management-api.git
cd notes-management-api/notes-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
copy .env.example .env
```

Your `.env` file:

```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret_key_change_this_too
JWT_REFRESH_EXPIRES_IN=30d
NODE_ENV=development
```

### 4. Run the application

```bash
npm start
```

You will see:
```
✅ Database connected successfully!
📁 Database location: .....\data\notes.db
📋 Tables created: users, notes, refresh_tokens

================================================
        NOTES MANAGEMENT API - STARTED         
================================================
🚀 Server     : http://localhost:3000
📚 Swagger UI : http://localhost:3000/api-docs
❤️  Health     : http://localhost:3000/health
------------------------------------------------
🔐 Auth       : http://localhost:3000/api/auth
📝 Notes      : http://localhost:3000/api/notes
================================================
```

### 5. Open Swagger Docs

```
http://localhost:3000/api-docs
```

---

## 🔗 API Endpoints

### Base URL: `https://notes-management-api-production.up.railway.app/api`

### 🔐 Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register a new user |
| POST | /auth/login | Login and get tokens |
| POST | /auth/refresh | Refresh access token |
| POST | /auth/logout | Logout user |
| GET | /auth/me | Get current user profile |

### 📝 Notes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /notes | Get all notes (paginated + searchable) |
| GET | /notes/:id | Get note by ID |
| POST | /notes | Create a new note |
| PUT | /notes/:id | Update a note |
| DELETE | /notes/:id | Delete a note |

---

## 🔑 Role-Based Access Control

| Action | Regular User | Admin |
|--------|-------------|-------|
| Register / Login | ✅ | ✅ |
| Create notes | ✅ own | ✅ |
| View notes | ✅ own only | ✅ all users |
| Update notes | ✅ own only | ✅ any |
| Delete notes | ✅ own only | ✅ any |

---

## 🧪 Example API Requests

### Register User
```bash
curl -X POST https://notes-management-api-production.up.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","email":"alice@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST https://notes-management-api-production.up.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"password123"}'
```

### Create Note
```bash
curl -X POST https://notes-management-api-production.up.railway.app/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"title":"My Note","content":"Note content here"}'
```

### Get All Notes
```bash
curl https://notes-management-api-production.up.railway.app/api/notes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Notes with Pagination and Search
```bash
curl "https://notes-management-api-production.up.railway.app/api/notes?page=1&limit=5&search=my" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Note
```bash
curl -X PUT https://notes-management-api-production.up.railway.app/api/notes/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"title":"Updated Title","content":"Updated content"}'
```

### Delete Note
```bash
curl -X DELETE https://notes-management-api-production.up.railway.app/api/notes/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Admin Account Provisioning

Public registration always creates a regular user account. Do not send an `admin` role in a registration request; the API ignores client-supplied roles. Create administrator accounts only through a trusted, authenticated deployment or database administration process. Never expose database credentials or an admin bootstrap secret in client-side code.

---

## ❌ Error Responses

| Status | Meaning |
|--------|---------|
| 401 | Unauthorized — invalid or missing token |
| 403 | Forbidden — accessing another user's resource |
| 404 | Resource not found |
| 409 | Conflict — duplicate email or username |
| 422 | Validation error — missing or invalid fields |
| 500 | Internal server error |

---

## ✅ Features Implemented

### Required Features
- [x] User Registration & Login
- [x] Password hashing with bcryptjs
- [x] JWT Access Tokens
- [x] Role-Based Access Control (user / admin)
- [x] Full CRUD for Notes
- [x] Ownership enforcement
- [x] Input validation with detailed error messages
- [x] Proper HTTP status codes
- [x] Environment variable configuration
- [x] README with setup instructions

### Optional Enhancements
- [x] Pagination for notes listing
- [x] Search notes by title
- [x] Refresh token mechanism
- [x] Swagger / OpenAPI documentation
- [x] Docker & Docker Compose setup

---

## 🐳 Docker Setup (Optional)

```bash
docker-compose up --build
```

---

## 📄 License

MIT

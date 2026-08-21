# EasiTex Backend API

A production-ready REST API built with **Express.js**, **MongoDB (Mongoose)**, and **JWT Authentication**.

---

## Tech Stack

| Layer          | Technology                         |
| -------------- | ---------------------------------- |
| Runtime        | Node.js (ES Modules)               |
| Framework      | Express.js                         |
| Database       | MongoDB via Mongoose               |
| Authentication | JSON Web Tokens (jsonwebtoken)     |
| Password Hash  | bcryptjs                           |
| Validation     | Zod                                |
| Logging        | Morgan                             |
| Email          | Nodemailer *(setup only)*          |
| File Uploads   | Multer *(installed, not wired)*    |
| Dev Server     | Nodemon                            |

---

## Project Structure

```
server/
├── src/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── constants/
│   │   └── roles.js            # User role enum (NORMAL | COMPANY | ADMIN)
│   ├── controllers/
│   │   └── authController.js   # Thin HTTP handlers
│   ├── middleware/
│   │   ├── authenticate.js     # JWT verification middleware (boilerplate)
│   │   └── authorize.js        # Role-based access control factory (boilerplate)
│   ├── models/
│   │   └── User.js             # Mongoose User schema + bcrypt pre-save hook
│   ├── routes/
│   │   └── authRoutes.js       # /api/auth/* route definitions
│   ├── services/
│   │   └── authService.js      # Business logic (boilerplate)
│   ├── uploads/                # Multer upload destination
│   ├── utils/
│   │   ├── ApiError.js         # Custom operational error class
│   │   └── ApiResponse.js      # Consistent success response shape
│   ├── validators/
│   │   └── authValidator.js    # Zod schemas: registerSchema, loginSchema
│   ├── app.js                  # Express application (middleware + routes)
│   └── server.js               # Entry point (dotenv → DB → listen)
├── .env                        # Environment variables (not committed)
├── .gitignore
└── package.json
```

---

## Environment Variables

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Development (hot-reload)
npm run dev

# Production
npm start
```

---

## API Endpoints

### Auth Routes — `/api/auth`

| Method | Path             | Description                    | Status      |
| ------ | ---------------- | ------------------------------ | ----------- |
| GET    | `/api/auth/health` | Auth route sanity check      | ✅ Ready    |
| POST   | `/api/auth/register` | Register a new user        | 🔜 Planned  |
| POST   | `/api/auth/login`    | Authenticate & get tokens  | 🔜 Planned  |
| POST   | `/api/auth/logout`   | Invalidate session         | 🔜 Planned  |
| GET    | `/api/auth/me`       | Get current user profile   | 🔜 Planned  |

---

## Architecture Principles

- **Clean Architecture** — business logic lives in `services/`, HTTP handling in `controllers/`
- **ES Modules** — all files use `import/export`
- **Centralised Error Handling** — `ApiError` + global error handler in `app.js`
- **Consistent Responses** — `ApiResponse` shapes every success payload
- **Role Constants** — roles defined in `constants/roles.js`, never hardcoded as strings

---

## User Roles

| Role      | Description                |
| --------- | -------------------------- |
| `NORMAL`  | Standard user (default)    |
| `COMPANY` | Business / organisational  |
| `ADMIN`   | Full system access         |

# Full Stack Authentication Application

A production-ready authentication system built with React, NestJS, and MongoDB.

## 📦 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd nestjs-mongodb-tanstack-router
```

### 2. Install dependencies and run the application

```bash
# Install all workspace dependencies (this installs for all apps and packages)
bun install
# Run the application
bun run dev
```

## 🛠️ Prerequisites

- Node.js (v18 or higher)
- npm or bun
- MongoDB (local or Atlas)

## 📋 Getting Started

### 1. Environment Configuration

#### Backend (.env)

Copy the example file and configure:

```bash
cd apps/backend
cp .env.example .env
```

Required environment variables:

- `MONGODB_URI` - Your MongoDB connection string
- `JWT_ACCESS_TOKEN_SECRET` - Secret for access tokens
- `JWT_REFRESH_TOKEN_SECRET` - Secret for refresh tokens
- `JWT_REFRESH_TOKEN_EXPIRATION` - Refresh token expiration in seconds (default: 604800 = 7 days)
- `JWT_ACCESS_TOKEN_EXPIRATION` - Access token expiration in seconds (default: 3600 = 1 hour)
- `FRONTEND_URL` - Frontend URL for CORS
- `PORT` - Backend port (default: 3000)

#### Frontend (.env)

```bash
cd apps/web
cp .env.example .env
```

Required environment variables:

- `VITE_API_URL` - Backend API URL (default: http://localhost:3000)

### 2. Run the application

#### Development Mode

**Run all apps in parallel:**

```bash
bun run dev
```

This will start both backend and frontend concurrently:

- Backend: http://localhost:3000
- Frontend: http://localhost:3001

**Or run individually:**

```bash
# Backend only
bun run dev --filter=backend

# Frontend only
bun run dev --filter=web
```

#### Production Build

**Build all apps:**

```bash
bun run build
```

**Or build individually:**

```bash
# Backend only
bun run build --filter=backend

# Frontend only
bun run build --filter=web
```

## 🧪 Testing

### Backend Tests

```bash
# From root directory
cd apps/backend
bun test              # Run tests
bun run test:watch    # Watch mode
bun run test:cov      # Coverage report
bun run test:ui       # Vitest UI
```

## 📚 API Documentation

Once the backend is running, visit:

- **Swagger UI**: http://localhost:3000/api

The API documentation includes:

- All available endpoints
- Request/response schemas
- Authentication requirements
- Try-it-out functionality

## 🔐 Authentication Flow

1. **Sign Up** (`POST /users`)
   - Validates email, name, and password
   - Hashes password with bcrypt
   - Creates user in database

2. **Sign In** (`POST /auth/login`)
   - Validates credentials
   - Generates JWT access & refresh tokens
   - Sets HTTP-only cookies

3. **Access Protected Routes**
   - Frontend includes JWT in cookies
   - Backend validates token via guard
   - Returns user data if valid

4. **Refresh Token** (`POST /auth/refresh`)
   - Uses refresh token to get new access token
   - Extends session without re-login

5. **Get Session** (`GET /auth/session`)
   - Returns current user information
   - Protected by JWT guard

## 📁 Project Structure

```
.
├── apps/
│   ├── backend/          # NestJS backend
│   │   ├── src/
│   │   │   ├── auth/     # Authentication module
│   │   │   ├── users/    # Users module
│   │   │   ├── common/   # Filters & interceptors
│   │   │   └── main.ts   # App entry point
│   │   └── test/         # E2E tests
│   └── web/              # React frontend
│       ├── src/
│       │   ├── routes/   # Page components
│       │   ├── lib/      # API & utilities
│       │   └── components/ # UI components
│       └── public/       # Static assets
├── .github/
│   └── workflows/        # CI/CD pipelines
└── README.md
```

## 🚦 CI/CD

GitHub Actions workflows are configured for:

- **Backend CI**: Linting, testing, and building
- **Frontend CI**: Type checking, linting, and building
- **Automated tests** on every push and pull request

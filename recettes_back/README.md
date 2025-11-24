# Recettes Backend (API)

Express + MongoDB REST API powering the Recettes application.

## Overview
- Framework: `Express` (Node.js, ES Modules)
- Database: `MongoDB` via `mongoose`
- Auth: JWT (`Authorization: Bearer <token>`)
- Base URL: `http://localhost:5000/api` (configurable via `PORT`)

## Requirements
- Node.js 18+
- MongoDB (local or via Docker Compose)

## Quick Start (Local Dev)
1. Install dependencies:
   - `npm install`
2. Create `.env` (see example below).
3. Start dev server (with reload):
   - `npm run dev`
4. API will be available at `http://localhost:5000/api`.

## Environment Variables
Create a `.env` file in `recettes_back/`:

```
PORT=5000
NODE_ENV=development
JWT_SECRET=changeme
MONGODB_URI=mongodb://localhost:27017/recette
```

- In Docker Compose, `MONGODB_URI` is set to connect the containerized MongoDB:
  - `mongodb://admin:pass@mongodb:27017/recette?authSource=admin`

## Available Scripts
- `npm start` – run server in production mode
- `npm run dev` – run with nodemon for development
- `npm run init:categories` – ensure base categories exist (idempotent)
- `npm run import:categories` – import categories from `data/categories.json`
- `npm run import:recipes` – import recipes from `data/recipes-example.json`

## API Routes (summary)
- `GET /api/health` – service health check
- `POST /api/auth/login` – login (returns JWT)
- `POST /api/auth/register` – register user
- `GET /api/categories` – list categories
- `GET /api/recipes` – list recipes
- `GET /api/users/:id` – user profile
- More routes under `routes/` with controllers in `controllers/`

## Data Models
- `models/Category.js` – unique `name`, optional `slug` auto-generated, `description`, etc.
- `models/Recipe.js` – recipe details, category relation, nutrition, rating, etc.
- `models/User.js` – username, email, hashed password, favorites, bookmarks
- `models/Comment.js`, `models/Notification.js` – comments and notifications

## Docker (Compose)
- The root `docker-compose.yml` starts:
  - `recettes_back` on port `5000`
  - `mongodb` with init and seed support
  - `recettes_front` served by Nginx
  - `mongo-express` UI on `http://localhost:8087`
- Build and run:
  - `docker compose up -d --build`
- Tail logs:
  - `docker compose logs -f recettes_back`

## Seeding Data
- Mongo init scripts (root `mongo-init/`):
  - `categories.js` is mounted to MongoDB init and can be re-run via one-shot job:
    - `docker compose up -d --build mongo-seed`
- Backend scripts:
  - `npm run init:categories`
  - `npm run import:categories`
  - `npm run import:recipes`

## Health Check
- `GET /api/health` returns app status; used by Docker healthcheck.

## Troubleshooting
- Cannot connect to MongoDB:
  - Verify `MONGODB_URI`
  - Ensure MongoDB is running (`docker compose ps`)
  - Check logs: `docker compose logs -f mongodb`
- 401/403 on protected routes:
  - Provide valid JWT in `Authorization` header
- CORS issues:
  - Confirm `cors` config in `server.js`

## Production Notes
- Use strong `JWT_SECRET`
- Set `NODE_ENV=production`
- Prefer a managed MongoDB or secured instance
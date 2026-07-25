# Techmagnate — SERP Task Console

Monorepo for DataForSEO Google Organic task management.

**Author:** Saurabh Anthwal

## Structure

```
techmagnate/
├── backend/     # Express + MongoDB + Redis (BullMQ)
├── frontend/    # React + Vite + Tailwind
└── README.md
```

## Features

- Single task creation (sandbox DataForSEO Live Advanced)
- Bulk CSV upload with validation, batching (100), and queue processing
- Task dashboard with server-side pagination, search, sort, filters, column toggle
- Helmet, CORS, rate limit, Swagger docs

## Prerequisites

- Node.js 18+
- MongoDB (`mongodb://127.0.0.1:27017/techmagnate`)
- Redis (`redis://127.0.0.1:6379`)

```bash
docker start redis
# or
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

## Setup

```bash
# install both apps
npm run install:all

# backend env
cp backend/.env.example backend/.env
# edit DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD

# frontend env (optional)
cp frontend/.env.example frontend/.env
```

## Run

Open **two terminals**:

```bash
# terminal 1 — API (http://localhost:3000)
npm run dev:backend

# terminal 2 — UI (http://localhost:5173)
npm run dev:frontend
```

- App: http://localhost:5173  
- API: http://localhost:3000  
- Swagger: http://localhost:3000/api-docs  
- Health: http://localhost:3000/health  

## Env notes

Never commit real `.env` files. Use:

- `backend/.env.example`
- `frontend/.env.example`

Development uses **DataForSEO sandbox** (`sandbox.dataforseo.com`), not production.

## Example CSV (bulk upload)

```csv
keyword,language,location,priority
react developer,en,2840,1
seo tools,en,2840,2
digital marketing,en,2840,1
```

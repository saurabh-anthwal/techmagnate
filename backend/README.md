# Backend

## Stack

Express, TypeScript, MongoDB, Redis (BullMQ), Helmet, CORS, Rate limit, Swagger

## Setup

```bash
npm install
```

Create `.env`

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/techmagnate
REDIS_URL=redis://127.0.0.1:6379

DATAFORSEO_LOGIN=user_login
DATAFORSEO_PASSWORD=user_password
DATAFORSEO_BASE_URL=https://sandbox.dataforseo.com
CORS_ORIGIN=http://localhost:5173
```

Start Redis

```bash
docker start redis
```

Run

```bash
npm run dev
```

Server: `http://localhost:3000`  
Swagger docs: `http://localhost:3000/api-docs`

## Security (basic)

- **Helmet** — secure HTTP headers
- **CORS** — allows frontend origins (`localhost:5173` + `CORS_ORIGIN`)
- **Rate limit** — 100 requests / 15 min on `/api/*`

## APIs

- `GET /health`
- `POST /api/v1/tasks`
- `POST /api/v1/tasks/bulk`
- `GET /api/v1/tasks`

# TaskFlow (MERN + Tailwind v4)

## Run
```bash
# 1. API
cd server && cp .env.example .env   # set MONGO_URI + JWT_SECRET
npm install && npm run dev          # http://localhost:5000

# 2. Web (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173 (proxies /api)
```
Requires Node 20+ and a running MongoDB.

## API
POST /api/auth/register · POST /api/auth/login · GET /api/auth/me
GET/POST /api/tasks · PUT/DELETE /api/tasks/:id · PUT /api/tasks/reorder `{items:[{id,status,position}]}`

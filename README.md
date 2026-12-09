# TaskFlow Server - Auth

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in MONGO_URI and JWT_SECRET
3. `npm run dev`

## Test in Postman
- POST /api/auth/register  { "name": "Sonu", "email": "a@b.com", "password": "123456" }
- POST /api/auth/login     { "email": "a@b.com", "password": "123456" }
- GET  /api/auth/me        Header: Authorization: Bearer <token>

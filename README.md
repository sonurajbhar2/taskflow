# TaskFlow

TaskFlow is a task manager with a three-column board for tracking work from **To do** through **In progress** to **Done**.

## Features

- Register and log in with JWT-based authentication
- Create, edit, and delete tasks with descriptions, priorities, and due dates
- Move and reorder tasks between board columns
- Search tasks and filter by priority or due date
- Toggle the interface theme

## Tech stack

- **Client:** React, Vite, Tailwind CSS v4
- **Server:** Node.js, Express, MongoDB, Mongoose

## Requirements

- Node.js 20 or later
- MongoDB (local or hosted)

## Getting started

### 1. Start the API

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```

On macOS or Linux, replace `Copy-Item .env.example .env` with:

```bash
cp .env.example .env
```

Edit `server/.env` and set `MONGO_URI` to your MongoDB connection string and `JWT_SECRET` to a long, random value. `PORT` defaults to `5000`; `CLIENT_ORIGIN` defaults to `http://localhost:5173`.

### 2. Start the client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Vite development server proxies `/api` requests to `http://localhost:5000`.

To create a production client bundle, run `npm run build` from the `client` directory.

## API

Authentication routes:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Get the current account |

Task routes require an `Authorization: Bearer <token>` header:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/tasks` | List the signed-in user's tasks |
| `POST` | `/api/tasks` | Create a task |
| `PUT` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `PUT` | `/api/tasks/reorder` | Update task columns and positions |

The reorder endpoint accepts a JSON body with an `items` array; each item contains `id`, `status`, and `position`.

## Environment variables

The API reads these values from `server/.env`:

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/taskflow` |
| `JWT_SECRET` | Secret used to sign tokens | Set your own value |
| `CLIENT_ORIGIN` | Allowed client origin for CORS | `http://localhost:5173` |

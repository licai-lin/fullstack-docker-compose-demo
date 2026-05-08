# Full Stack Docker Compose Demo

This project demonstrates a full-stack application running with Docker Compose.

- Frontend: React app served by Nginx
- Backend: Express API server
- Compose file: `docker-compose.yml`

## Structure

```text
frontend/
backend/
docker-compose.yml
DOCKER_COMPOSE_GUIDE.md
```

## Run with Docker Compose

```bash
docker compose up --build
```

Open the frontend:

```text
http://localhost:3000
```

The backend is exposed at:

```text
http://localhost:5001
```

Inside Docker, the frontend proxies `/api/*` requests through Nginx to the backend service at:

```text
backend:5001
```

## Docker Compose Guide

For a line-by-line explanation of `docker-compose.yml`, see:

[Docker Compose Guide](DOCKER_COMPOSE_GUIDE.md)

## Local Development

Run the backend and frontend in separate terminals:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Vite proxies `/api/*` to `http://localhost:5001` in local development.

## Useful Commands

Stop and remove the running containers:

```bash
docker compose down
```

Rebuild images after code changes:

```bash
docker compose up --build
```

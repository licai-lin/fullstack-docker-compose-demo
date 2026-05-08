# Docker Compose Guide

This is a Docker Compose YAML file, usually named `docker-compose.yml` or `compose.yml`.

It defines **multiple containers/services** that should run together as one application.

In this project:

- `backend` = Node.js API server
- `frontend` = frontend website, such as React/Vue/etc.

Docker Compose helps you start everything together using:

```bash
docker compose up
```

---

# Full File

```yml
services:
  backend:
    build:
      context: ./backend
    ports:
      - "5001:5001"
    environment:
      NODE_ENV: production
      PORT: 5001

  frontend:
    build:
      context: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```

---

# Overall Logic

Think of this file as:

```text
Start 2 containers:

1. backend container
   - build from ./backend
   - expose port 5001

2. frontend container
   - build from ./frontend
   - expose port 3000
   - wait for backend first
```

---

# Step-by-Step Line by Line

---

# 1. services:

```yml
services:
```

This means:

```text
List all containers/apps to run
```

Under `services`, each item becomes one container.

Here you have:

```yml
backend:
frontend:
```

So:

```text
Docker will create TWO containers
```

---

# 2. backend:

```yml
backend:
```

This is the service/container name.

You can think:

```text
Container name = backend
```

Docker Compose internally creates a generated container name, for example:

```text
fullstack-docker-compose-demo-backend-1
```

You can access it from other containers using hostname:

```text
backend
```

This is very important later.

---

# 3. build:

```yml
build:
```

This means:

```text
Build Docker image from Dockerfile
```

Instead of downloading an image like:

```yml
image: node:22
```

you are building your own custom image.

---

# 4. context: ./backend

```yml
context: ./backend
```

This means:

```text
Look inside ./backend folder
```

Docker expects:

```text
./backend/Dockerfile
```

Example:

```text
project/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
```

---

# Build Flow

Docker does:

```text
1. Go into ./backend
2. Find Dockerfile
3. Build image
4. Create container from image
```

---

# 5. ports:

```yml
ports:
```

This maps:

```text
Your computer <-> container
```

This is a very important concept.

---

# 6. "5001:5001"

```yml
- "5001:5001"
```

Format:

```text
HOST_PORT : CONTAINER_PORT
```

Meaning:

```text
Your Mac port 5001
-> forwards to container port 5001
```

Visual:

```text
Browser/Postman
localhost:5001
        |
        v
Docker Container
port 5001
```

---

# Why Needed?

Without this:

```text
Container is isolated
Cannot access from outside
```

Ports expose the container to your computer.

---

# Backend Example

If Express server runs:

```js
app.listen(5001)
```

inside the container.

Then from your Mac:

```text
http://localhost:5001
```

works because of:

```yml
"5001:5001"
```

---

# 7. environment:

```yml
environment:
```

This sets environment variables inside the container.

Equivalent to:

```bash
export NODE_ENV=production
```

inside a Linux container.

---

# 8. NODE_ENV: production

```yml
NODE_ENV: production
```

Inside the container:

```js
process.env.NODE_ENV
```

becomes:

```text
production
```

Common uses:

- production mode
- logging changes
- optimization
- disable debug features

---

# 9. PORT: 5001

```yml
PORT: 5001
```

Inside Node.js:

```js
process.env.PORT
```

becomes:

```text
5001
```

Usually:

```js
app.listen(process.env.PORT)
```

---

# Frontend Section

---

# 10. frontend:

```yml
frontend:
```

This is the second container/service.

Docker creates another isolated container.

---

# 11. build:

```yml
build:
  context: ./frontend
```

Same logic as the backend service.

Docker looks for:

```text
./frontend/Dockerfile
```

Example:

```text
frontend/
├── Dockerfile
├── package.json
└── dist/
```

---

# 12. ports:

```yml
ports:
  - "3000:80"
```

Meaning:

```text
Mac localhost:3000
-> container port 80
```

---

# Why Port 80?

Usually, a frontend production container runs Nginx:

```text
Nginx default port = 80
```

So:

```text
localhost:3000
```

opens the frontend website.

---

# Visual

```text
Browser
localhost:3000
        |
        v
Frontend Container
Nginx port 80
```

---

# 13. depends_on:

```yml
depends_on:
  - backend
```

Meaning:

```text
Start backend BEFORE frontend
```

Not:

```text
Wait until backend is fully ready
```

Only:

```text
Start order
```

---

# Why Useful?

Frontend may call API:

```text
http://backend:5001
```

inside the Docker network.

So the backend should exist first.

---

# Important Docker Networking Logic

Docker Compose automatically creates:

```text
Private network
```

All services can talk using service names.

So frontend can access backend using:

```text
http://backend:5001
```

Not:

```text
localhost:5001
```

inside containers.

---

# Very Important

Inside the frontend container:

```text
localhost
```

means:

```text
frontend container itself
```

Not your Mac.

---

# Internal Docker Network

Docker Compose automatically creates something like:

```text
fullstack-docker-compose-demo_default network
```

Containers inside can communicate:

```text
frontend -> backend
```

using service names.

---

# Real Architecture

```text
                Your Mac
        ----------------------
        localhost:3000
                |
                v
        Frontend Container
              nginx
                |
                v
        http://backend:5001
                |
                v
         Backend Container
             Node.js
```

---

# Typical Backend Dockerfile

Example:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY src ./src

EXPOSE 5001

CMD ["npm", "start"]
```

---

# Typical Frontend Dockerfile

For React/Vite:

```dockerfile
# Build stage
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

# When You Run

```bash
docker compose up
```

Docker does:

---

## Step 1

Build backend image.

---

## Step 2

Build frontend image.

---

## Step 3

Create Docker network.

---

## Step 4

Start backend container.

---

## Step 5

Start frontend container.

---

# Useful Commands

## Start

```bash
docker compose up
```

---

## Background mode

```bash
docker compose up -d
```

---

## Stop

```bash
docker compose down
```

---

## Rebuild after code changes

```bash
docker compose up --build
```

---

# Why Docker Compose Is Popular

For full-stack apps:

Instead of manually running:

```bash
cd backend
npm install
npm run dev

cd frontend
npm install
npm run dev
```

Compose manages everything:

```bash
docker compose up
```

One command.

---

# Real Industry Usage

Very common for:

- React + Node.js
- Next.js + PostgreSQL
- Python + Redis
- Microservices
- CI/CD pipelines
- Team development
- Same environment everywhere

---

# Key Concepts Summary

| Concept | Meaning |
| --- | --- |
| service | one container/app |
| build | build image from Dockerfile |
| context | folder location |
| ports | expose container port |
| environment | env variables inside container |
| depends_on | startup order |
| compose | run multiple containers together |
| service name | internal hostname |


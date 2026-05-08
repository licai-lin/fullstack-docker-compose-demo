# Frontend Dockerfile Guide

This is a more advanced Dockerfile.

It uses:

```text
Multi-stage build
```

Very common for:

- React
- Vue
- Vite
- Angular
- frontend production apps

---

# Big Picture First

This Dockerfile does:

```text
Stage 1:
Build frontend app using Node.js

Stage 2:
Use lightweight Nginx server to serve final static files
```

---

# Why Use Multi-Stage?

Because frontend build tools:

- Node.js
- npm
- Vite
- webpack

are only needed during build.

After build, frontend becomes:

```text
HTML
CSS
JavaScript
```

Static files only.

No need Node.js anymore.

---

# Result

Final image becomes:

```text
Much smaller
Much faster
More secure
```

---

# Full Dockerfile

```dockerfile
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

# Very Important Concept

This Dockerfile has:

```text
TWO separate Linux environments
```

---

# Stage 1

```dockerfile
FROM node:22-alpine AS build
```

Purpose:

```text
Build frontend app
```

---

# Stage 2

```dockerfile
FROM nginx:1.27-alpine
```

Purpose:

```text
Serve final website
```

---

# Final Image

Only contains:

```text
Nginx
Built frontend files
```

Not:

```text
Node.js
npm
source code
node_modules
```

Very important optimization.

---

# Step-by-Step

---

# Stage 1 - Build Frontend

---

# 1. FROM node:22-alpine AS build

```dockerfile
FROM node:22-alpine AS build
```

Meaning:

```text
Use Node.js Alpine Linux image
```

and:

```text
Name this stage = build
```

---

# AS build

This creates a label:

```text
build
```

Later we can reference it:

```dockerfile
COPY --from=build
```

Very important later.

---

# Visual

```text
Stage 1
┌─────────────────────┐
│ Alpine Linux        │
│ Node.js v22         │
│ npm                 │
└─────────────────────┘
```

---

# 2. WORKDIR /app

```dockerfile
WORKDIR /app
```

Same as:

```bash
cd /app
```

inside container.

---

# 3. COPY package*.json ./

```dockerfile
COPY package*.json ./
```

Copies:

```text
package.json
package-lock.json
```

into container.

---

# 4. RUN npm install

```dockerfile
RUN npm install
```

Installs all dependencies.

Unlike the backend example:

```dockerfile
--omit=dev
```

is not used.

Why?

Because frontend build requires:

- Vite
- webpack
- TypeScript
- Babel

which are usually in:

```text
devDependencies
```

---

# 5. COPY . .

```dockerfile
COPY . .
```

Copies the entire frontend project.

Example:

```text
src/
public/
vite.config.js
index.html
```

all copied.

---

# Visual

Mac:

```text
frontend/
├── src/
├── public/
├── vite.config.js
├── package.json
```

Container:

```text
/app/
├── src/
├── public/
├── vite.config.js
├── package.json
```

---

# 6. RUN npm run build

```dockerfile
RUN npm run build
```

This executes:

```bash
npm run build
```

inside container.

---

# package.json Connection

Usually:

```json
{
  "scripts": {
    "build": "vite build"
  }
}
```

or:

```json
{
  "scripts": {
    "build": "react-scripts build"
  }
}
```

---

# What Happens?

Frontend source code:

```text
React
TypeScript
JSX
Tailwind
```

gets compiled into:

```text
Pure HTML/CSS/JS
```

---

# Output Folder

Usually:

Vite:

```text
dist/
```

Create React App:

```text
build/
```

This Dockerfile uses:

```text
/app/dist
```

So this project uses the Vite-style output folder.

---

# Example

Before build:

```text
src/App.jsx
```

After build:

```text
dist/assets/index-abc123.js
dist/index.html
```

---

# Important

At this point:

```text
Frontend app is fully built
```

No React source needed anymore.

---

# Stage 2 - Nginx Server

---

# 7. FROM nginx:1.27-alpine

```dockerfile
FROM nginx:1.27-alpine
```

Now:

```text
Completely new clean stage
```

Important:

Previous stage files disappear unless copied manually.

---

# Visual

```text
Stage 2
┌─────────────────────┐
│ Alpine Linux        │
│ Nginx               │
└─────────────────────┘
```

No Node.js now.

---

# What is Nginx?

Nginx is a high-performance web server.

It serves:

- HTML
- CSS
- JS
- images

Very fast.

---

# Why Nginx for Frontend?

Because production frontend is just static files.

Nginx is:

- faster
- smaller
- lower memory
- production-grade

than running Node.js.

---

# 8. COPY nginx.conf ...

```dockerfile
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

Copies custom Nginx configuration.

---

# Meaning

From your project:

```text
nginx.conf
```

to inside container:

```text
/etc/nginx/conf.d/default.conf
```

---

# Why Needed?

SPA apps like React/Vue need routing support.

Without config:

```text
/about
/dashboard
```

may break on refresh.

This project also uses Nginx to proxy API requests:

```text
/api/* -> http://backend:5001/api/*
```

---

# Common nginx.conf

Example:

```nginx
server {
  listen 80;

  location / {
    root /usr/share/nginx/html;
    index index.html;

    try_files $uri /index.html;
  }
}
```

---

# try_files Important

This line:

```nginx
try_files $uri /index.html;
```

tells Nginx:

```text
If route not found,
return index.html
```

Essential for React Router.

---

# 9. COPY --from=build ...

```dockerfile
COPY --from=build /app/dist /usr/share/nginx/html
```

Most important line.

---

# What It Means

Copy files:

```text
FROM stage "build"
```

Specifically:

```text
/app/dist
```

into:

```text
/usr/share/nginx/html
```

---

# Visual

Stage 1:

```text
/app/dist/
├── index.html
├── assets/
```

Stage 2:

```text
/usr/share/nginx/html/
├── index.html
├── assets/
```

---

# Why This Is Powerful

Only built files copied.

Not copied:

- node_modules
- src
- npm
- React source
- TypeScript

Final image becomes tiny.

---

# Real Benefit

Without multi-stage:

```text
Image size = 500MB+
```

With multi-stage:

```text
Image size = ~20MB
```

Huge difference.

---

# 10. EXPOSE 80

```dockerfile
EXPOSE 80
```

Meaning:

```text
Nginx listens on port 80
```

---

# Why 80?

Port 80 is the standard HTTP port.

---

# 11. CMD ["nginx", "-g", "daemon off;"]

```dockerfile
CMD ["nginx", "-g", "daemon off;"]
```

Starts Nginx server.

---

# Important

Normally Nginx runs in background daemon mode.

But Docker containers require:

```text
One foreground main process
```

---

# daemon off;

Means:

```text
Keep nginx running in foreground
```

Otherwise the container exits immediately.

---

# Very Important Docker Logic

Container lives only while the main process runs.

If process stops:

```text
Container stops
```

---

# Full Build Flow

---

# Stage 1

```text
Node.js container
|
├── npm install
├── npm run build
|
└── creates dist/
```

---

# Stage 2

```text
Nginx container
|
├── copy dist/
|
└── serve website
```

---

# Final Runtime Architecture

```text
Browser
localhost:3000
        |
        v
Docker Container
        |
        v
Nginx
        |
        v
Static HTML/CSS/JS
```

---

# Real Production Flow

Frontend build:

```text
React/TypeScript
```

Compiled into:

```text
Optimized JavaScript bundles
```

Served by:

```text
Nginx
```

---

# Why Not Use Node.js In Production Frontend?

You could.

Example:

```bash
npm run preview
```

But:

- slower
- larger image
- unnecessary
- more memory

Nginx is better for static frontend hosting.

---

# Key Concepts Summary

| Instruction | Meaning |
| --- | --- |
| FROM ... AS build | create named build stage |
| npm run build | compile frontend |
| second FROM | new clean image |
| nginx | production web server |
| COPY --from=build | copy build artifacts |
| daemon off | keep container alive |

---

# Most Important Understanding

This Dockerfile separates:

| Build Environment | Production Environment |
| --- | --- |
| Node.js | Nginx |
| npm | static files only |
| source code | optimized build |
| large | very small |

This is one of the most common professional frontend Docker patterns today.


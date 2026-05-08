# Backend Dockerfile Guide

This is a Dockerfile.

A `Dockerfile` is basically:

```text
Instructions to build a custom Linux image
```

Then Docker creates containers from that image.

---

# Full Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

EXPOSE 5001

CMD ["npm", "start"]
```

---

# Big Picture First

This Dockerfile says:

```text
1. Start from lightweight Node.js Linux image
2. Create /app folder
3. Copy package.json
4. Install dependencies
5. Copy project files
6. Tell Docker app uses port 5001
7. Start application
```

---

# What Docker Actually Does

When building image:

```bash
docker build .
```

Docker executes line by line.

Think:

```text
Step 1
Step 2
Step 3
...
```

Each step creates a new image layer.

---

# 1. FROM node:22-alpine

```dockerfile
FROM node:22-alpine
```

This means:

```text
Start from existing Node.js image
```

Docker downloads the official Node.js image.

---

# What is node:22-alpine?

Two parts:

```text
node       = official Node.js image
22         = Node.js version 22
alpine     = lightweight Linux distro
```

---

# Alpine Linux

Alpine is:

```text
Very small Linux OS
```

Normal Linux image:

```text
~1GB
```

Alpine:

```text
~50MB to 100MB
```

Very popular for Docker.

---

# Without This Line

Docker would not know:

```text
Which operating system?
Which Node version?
```

---

# Visual

```text
Docker Image
┌────────────────────┐
│ Alpine Linux       │
│ Node.js v22        │
└────────────────────┘
```

---

# 2. WORKDIR /app

```dockerfile
WORKDIR /app
```

Means:

```text
Inside container, use /app as current folder
```

Equivalent Linux command:

```bash
cd /app
```

---

# Important

If `/app` does not exist:

```text
Docker automatically creates it
```

---

# After This Line

All future commands run inside:

```text
/app
```

---

# Visual

Before:

```text
/
```

After:

```text
/app
```

---

# 3. COPY package*.json ./

```dockerfile
COPY package*.json ./
```

This copies files from:

```text
Your computer -> container
```

---

# Source

```text
package*.json
```

means:

```text
package.json
package-lock.json
```

using wildcard `*`.

---

# Destination

```text
./
```

means:

```text
current folder
```

Current folder = `/app`

because of:

```dockerfile
WORKDIR /app
```

---

# Result

Container becomes:

```text
/app/package.json
/app/package-lock.json
```

---

# Why Copy package.json First?

Very important optimization.

---

# Docker Layer Cache Logic

Docker caches layers.

If source code changes:

```text
src changes
```

but:

```text
package.json unchanged
```

then Docker skips reinstalling npm packages.

Faster builds.

---

# Industry Standard Pattern

Always:

```dockerfile
COPY package.json
RUN npm install
COPY source code
```

Not:

```dockerfile
COPY everything
RUN npm install
```

---

# 4. RUN npm install --omit=dev

```dockerfile
RUN npm install --omit=dev
```

This runs a command inside the container during build.

Equivalent:

```bash
npm install --omit=dev
```

---

# What It Does

Installs dependencies from:

```text
package.json
```

---

# --omit=dev

Means:

```text
Do NOT install devDependencies
```

---

# Example

```json
{
  "dependencies": {
    "express": "^5.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

Production installs only:

```text
express
```

Not:

```text
nodemon
```

---

# Why?

Production containers should be:

- smaller
- faster
- more secure

No need for development tools.

---

# Important Difference

## dependencies

Needed in production.

Example:

- express
- react
- axios

---

## devDependencies

Only for development.

Example:

- nodemon
- eslint
- prettier
- TypeScript compiler

---

# 5. COPY . .

```dockerfile
COPY . .
```

Copies the backend project files into the container.

---

# Meaning

From your Mac backend folder:

```text
.
```

to container:

```text
/app
```

---

# Visual

Mac:

```text
backend/
├── package.json
├── src/
│   ├── server.js
│   └── routes/
```

Container:

```text
/app/
├── package.json
├── src/
│   ├── server.js
│   └── routes/
```

---

# Why Separate COPY?

Again:

```text
Docker cache optimization
```

If only source changes:

```text
npm install layer reused
```

Very fast rebuilds.

---

# 6. EXPOSE 5001

```dockerfile
EXPOSE 5001
```

This means:

```text
This container intends to use port 5001
```

---

# Very Important

`EXPOSE` does not publish the port.

It is only:

```text
documentation/metadata
```

---

# Actual Port Publishing

Done by:

```bash
docker run -p 5001:5001
```

or Docker Compose:

```yml
ports:
  - "5001:5001"
```

---

# Think of EXPOSE As

```text
"Hey Docker, my app uses 5001"
```

---

# 7. CMD ["npm", "start"]

```dockerfile
CMD ["npm", "start"]
```

This is:

```text
Default startup command
```

When the container starts:

Docker runs:

```bash
npm start
```

---

# package.json Connection

Usually:

```json
{
  "scripts": {
    "start": "node src/server.js"
  }
}
```

So the container actually runs:

```bash
node src/server.js
```

---

# Very Important Difference

## RUN

Runs during image build.

Example:

```dockerfile
RUN npm install
```

Build-time only.

---

## CMD

Runs when container starts.

Example:

```dockerfile
CMD ["npm", "start"]
```

Runtime command.

---

# Build vs Run

---

# Build Phase

```bash
docker build .
```

Docker executes:

```dockerfile
FROM
WORKDIR
COPY
RUN
COPY
EXPOSE
```

Creates image.

---

# Run Phase

```bash
docker run image-name
```

Docker executes:

```dockerfile
CMD
```

Starts container.

---

# Full Visual Flow

---

# Step 1 - Build Image

```text
Dockerfile
    |
    v
Build Image
```

Image contains:

```text
Linux
Node.js
node_modules
source code
```

---

# Step 2 - Run Container

```text
Image
  |
  v
Container
```

Container executes:

```bash
npm start
```

---

# Real Flow Diagram

```text
Mac Files
|
├── package.json
├── src/
|
v

Docker Build
|
├── FROM node:22-alpine
├── Create /app
├── Copy package.json
├── npm install
├── Copy src
|
v

Docker Image
|
v

Docker Container
|
└── npm start
```

---

# Why COPY . . Is Simple

This Dockerfile copies the whole backend project:

```dockerfile
COPY . .
```

That is simple and works well when the project may later include folders like:

- `prisma/`
- `public/`
- `views/`
- `dist/`

The important part is using `.dockerignore` to avoid copying unnecessary files.

---

# Important .dockerignore File

Use `.dockerignore` to exclude files from `COPY . .`.

Example:

```dockerignore
node_modules
.git
.env
*.log
DOCKERFILE_GUIDE.md
```

---

# Common Development Version

Development Dockerfile:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5001

CMD ["npm", "run", "dev"]
```

Uses:

```text
nodemon
hot reload
```

---

# Key Concepts Summary

| Instruction | Meaning |
| --- | --- |
| FROM | base Linux image |
| WORKDIR | current folder inside container |
| COPY | copy files into container |
| RUN | execute during build |
| EXPOSE | document intended port |
| CMD | startup command |

---

# Most Important Logic

Docker image is basically:

```text
A mini Linux computer snapshot
```

Your Dockerfile describes:

```text
How to create that mini computer
```

Then container is:

```text
Running instance of that mini computer
```

import cors from "cors";
import express from "express";

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "backend",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/message", (_req, res) => {
  res.json({
    message: "Hello from the Dockerized Express backend!",
    items: ["frontend", "backend", "docker-compose"]
  });
});

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import batchesRouter from "./routes/batches.js";
import { initStore } from "./utils/store.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "ShelfLife API",
    storage: mongoose.connection.readyState === 1 ? "mongodb" : "in-memory",
    timestamp: new Date().toISOString()
  });
});

app.use("/api", batchesRouter);

async function startServer() {
  const uri = process.env.MONGODB_URI?.trim();

  if (uri) {
    try {
      await mongoose.connect(uri);
      console.log("Connected to MongoDB.");
    } catch (err) {
      console.warn(
        "MongoDB connection failed; falling back to in-memory mode:",
        err.message
      );
    }
  } else {
    console.log("Running in instant in-memory demo mode (no MONGODB_URI set).");
  }

  await initStore();

  app.listen(PORT, () => {
    console.log(`ShelfLife backend running on http://localhost:${PORT}`);
  });
}

startServer();
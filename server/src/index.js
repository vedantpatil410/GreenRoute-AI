import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import routesRoutes from "./routes/routes.js";
import feedbackRoutes from "./routes/feedback.js";

dotenv.config();

const app = express();

// CORS: allow frontend
app.use(
  cors({
    origin: "*",
    credentials: false
  })
);

// JSON body parsing
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ status: "GreenRoute API running" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/routes", routesRoutes);
app.use("/api/feedback", feedbackRoutes);

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
});

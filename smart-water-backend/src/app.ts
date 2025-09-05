import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import { json } from "body-parser";
import router from "./routes";
import { errorHandler } from "./middleware/error.middleware";

export function createApp() {
  const app = express();

  // Security & middleware
  app.use(helmet());
  app.use(cors());
  app.use(json());
  app.use(cookieParser());
  app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));

 app.get("/", (req, res) => {
  res.send("SmartWater API is running 🚀");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", router);

  // Error handler
  app.use(errorHandler);

  return app;
}

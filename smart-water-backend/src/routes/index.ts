import { Router } from "express";
import authRoutes from "./auth.routes";
import devicesRoutes from "./devices.routes";
import ingestRoutes from "./ingest.routes";

const router = Router();
router.use("/auth", authRoutes);
router.use("/devices", devicesRoutes);
router.use("/ingest", ingestRoutes);

export default router;

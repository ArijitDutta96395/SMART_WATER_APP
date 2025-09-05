import { Router } from "express";
import * as devices from "../controllers/devices.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();
router.post("/claim", requireAuth, devices.claimDevice);
router.get("/", requireAuth, devices.listDevices);

export default router;

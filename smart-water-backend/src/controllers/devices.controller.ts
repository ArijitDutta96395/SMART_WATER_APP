import { Request, Response } from "express";
import { DeviceModel } from "../models/device.model";
import crypto from "crypto";

export async function claimDevice(req: Request, res: Response) {
  const { deviceId, claimCode } = req.body;
  const userId = (req as any).user._id;

  if (!deviceId || !claimCode) return res.status(400).json({ message: "deviceId & claimCode required" });

  const device = await DeviceModel.findOne({ deviceId });
  if (!device) return res.status(404).json({ message: "Device not found" });

  // For the scaffold assume claimCodeHash is stored in device.provisioning.claimCodeHash as sha256
  const givenHash = crypto.createHash("sha256").update(claimCode).digest("hex");
  if (!device.provisioning || device.provisioning.claimCodeHash !== givenHash) {
    return res.status(403).json({ message: "Invalid claim code" });
  }

  device.ownerUserId = userId;
  device.provisioning.claimed = true;
  device.provisioning.claimCodeHash = undefined;
  await device.save();

  res.json({ ok: true, device });
}

export async function listDevices(req: Request, res: Response) {
  const userId = (req as any).user._id;
  const devices = await DeviceModel.find({
    $or: [{ ownerUserId: userId }, { "members.userId": userId }],
  });
  res.json({ devices });
}

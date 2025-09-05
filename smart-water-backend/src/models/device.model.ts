import { Schema, model, Document } from "mongoose";

export interface IDevice extends Document {
  deviceId: string;
  name?: string;
  ownerUserId?: string;
  members?: { userId: string; role: string }[];
  firmwareVersion?: string;
  provisioning?: { claimed?: boolean; claimCodeHash?: string };
  location?: { label?: string; lat?: number; lng?: number };
  createdAt: Date;
  updatedAt: Date;
}

const DeviceSchema = new Schema<IDevice>({
  deviceId: { type: String, required: true, unique: true },
  name: String,
  ownerUserId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  members: [{ userId: { type: Schema.Types.ObjectId, ref: "User" }, role: String }],
  firmwareVersion: String,
  provisioning: {
    claimed: { type: Boolean, default: false },
    claimCodeHash: String,
  },
  location: {
    label: String,
    lat: Number,
    lng: Number,
  },
}, { timestamps: true });

export const DeviceModel = model<IDevice>("Device", DeviceSchema);

import { Schema, model, Document } from "mongoose";

export interface ITelemetry extends Document {
  deviceId: string;
  ts: Date;
  tds?: number;
  ph?: number;
  tempC?: number;
  flowLpm?: number;
  tankPct?: number;
  raw?: string;
}

const TelemetrySchema = new Schema<ITelemetry>({
  deviceId: { type: String, required: true },
  ts: { type: Date, default: Date.now },
  tds: Number,
  ph: Number,
  tempC: Number,
  flowLpm: Number,
  tankPct: Number,
  raw: String,
}, { timestamps: true });

export const TelemetryModel = model<ITelemetry>("Telemetry", TelemetrySchema);

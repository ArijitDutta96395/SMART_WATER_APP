import { Schema, model, Document } from "mongoose";

export interface IRefreshToken extends Document {
  userId: string;
  token: string;
  expiresAt: Date;
  revoked?: boolean;
}

const RefreshSchema = new Schema<IRefreshToken>({
  userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  revoked: { type: Boolean, default: false },
});

export const RefreshTokenModel = model<IRefreshToken>("RefreshToken", RefreshSchema);

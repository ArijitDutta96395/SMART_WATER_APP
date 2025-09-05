import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  roles: string[];
  profile?: { name?: string; phone?: string };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  roles: { type: [String], default: ["user"] },
  profile: {
    name: String,
    phone: String,
  },
}, { timestamps: true });

export const UserModel = model<IUser>("User", UserSchema);

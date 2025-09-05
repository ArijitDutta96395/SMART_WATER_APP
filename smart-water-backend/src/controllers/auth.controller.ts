import { Request, Response } from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { UserModel } from "../models/user.model";
import { RefreshTokenModel } from "../models/refreshToken.model";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../services/jwt.service";
import { config } from "../config";

export async function register(req: Request, res: Response) {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ message: "email & password required" });

  const existing = await UserModel.findOne({ email });
  if (existing) return res.status(409).json({ message: "Email already in use" });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await UserModel.create({ email, passwordHash, profile: { name } });

  const accessToken = signAccessToken({ sub: user._id, roles: user.roles });
  const refreshToken = signRefreshToken({ sub: user._id });

  // persist refresh token
  const rt = await RefreshTokenModel.create({
    userId: user._id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
  });

  res.json({ user: { id: user._id, email: user.email }, accessToken, refreshToken });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const accessToken = signAccessToken({ sub: user._id, roles: user.roles });
  const refreshToken = signRefreshToken({ sub: user._id });

  await RefreshTokenModel.create({
    userId: user._id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
  });

  res.json({ accessToken, refreshToken });
}

export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ message: "refreshToken required" });
  try {
    const payload = verifyRefreshToken(refreshToken) as any;
    // check token exists and not revoked
    const doc = await RefreshTokenModel.findOne({ token: refreshToken, revoked: false });
    if (!doc) return res.status(401).json({ message: "invalid refresh" });

    const userId = payload.sub;
    const user = await UserModel.findById(userId);
    if (!user) return res.status(404).json({ message: "user not found" });

    const newAccess = signAccessToken({ sub: user._id, roles: user.roles });
    res.json({ accessToken: newAccess });
  } catch (err) {
    return res.status(401).json({ message: "invalid refresh" });
  }
}

export async function logout(req: Request, res: Response) {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ message: "refreshToken required" });
  await RefreshTokenModel.updateOne({ token: refreshToken }, { revoked: true });
  res.json({ ok: true });
}

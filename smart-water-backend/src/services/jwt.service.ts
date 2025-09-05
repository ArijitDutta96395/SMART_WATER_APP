import jwt from "jsonwebtoken";
import { config } from "../config";

export function signAccessToken(payload: object) {
  return jwt.sign(payload, config.jwtAccessSecret, { expiresIn: config.accessExpiresIn });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, config.jwtRefreshSecret, { expiresIn: config.refreshExpiresIn });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, config.jwtAccessSecret);
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, config.jwtRefreshSecret);
}

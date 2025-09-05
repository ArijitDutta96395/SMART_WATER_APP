import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/smartwater",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "secret_access",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "secret_refresh",
  accessExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
  refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "30d",
  mqttUrl: process.env.MQTT_URL || "mqtt://localhost:1883",
};

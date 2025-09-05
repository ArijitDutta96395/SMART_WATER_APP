import mqtt from "mqtt";
import { config } from "../config";
import { TelemetryModel } from "../models/telemetry.model";
import { StatusModel } from "../models/status.model";
import { io } from "./socket.service";
import { logger } from "../utils/logger";

export function initMqtt() {
  const client = mqtt.connect(config.mqttUrl, {
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
  });

  client.on("connect", () => {
    logger.info("MQTT connected");
    client.subscribe("devices/+/telemetry", (err) => {
      if (err) logger.error("subscribe err", err);
    });
  });

  client.on("message", async (topic, message) => {
    try {
      // topic = devices/{deviceId}/telemetry
      const parts = topic.split("/");
      const deviceId = parts[1];
      const payload = JSON.parse(message.toString());

      const tele = await TelemetryModel.create({
        deviceId,
        ts: payload.ts ? new Date(payload.ts) : new Date(),
        ...payload.metrics,
        raw: payload,
      });

      await StatusModel.updateOne(
        { deviceId },
        {
          $set: {
            online: true,
            lastSeen: new Date(),
            metrics: payload.metrics,
          },
        },
        { upsert: true }
      );

      // emit via socket.io
      io && io.to(`device:${deviceId}`).emit("telemetry", tele);
    } catch (err) {
      logger.error("mqtt message error", err);
    }
  });

  return client;
}

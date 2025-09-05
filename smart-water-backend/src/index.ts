import http from "http";
import { createApp } from "./app";
import { connectDB } from "./db/mongoose";
import { config } from "./config";
import { initSocket } from "./services/socket.service";
import { initMqtt } from "./services/mqtt.service";
import { logger } from "./utils/logger";

async function main() {
  await connectDB(config.mongoUri);

  const app = createApp();
  const server = http.createServer(app);

  initSocket(server);
  initMqtt(); // optional: only if MQTT broker configured

  server.listen(config.port, '0.0.0.0', () => {
    logger.info(`Server running on port ${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

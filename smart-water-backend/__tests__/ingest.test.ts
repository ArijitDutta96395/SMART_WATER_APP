import request from "supertest";
import { createApp } from "../src/app";
import { connectDB } from "../src/db/mongoose";
import { UserModel } from "../src/models/user.model";
import { DeviceModel } from "../src/models/device.model";
import { RefreshTokenModel } from "../src/models/refreshToken.model";
import { TelemetryModel } from "../src/models/telemetry.model";

// Mock the socket service
jest.mock("../src/services/socket.service", () => ({
  io: {
    to: jest.fn().mockReturnThis(),
    emit: jest.fn(),
  },
}));

let app: any;
let accessToken: string;

beforeAll(async () => {
  await connectDB(process.env.MONGO_URI || "mongodb://localhost:27017/smartwater_test");
  app = createApp();
  // Clean up test database
  await UserModel.deleteMany({});
  await DeviceModel.deleteMany({});
  await RefreshTokenModel.deleteMany({});
  await TelemetryModel.deleteMany({});

  // Create a test user and get access token
  const user = {
    email: "ingest@test.com",
    password: "password123",
    name: "Test User",
  };
  await request(app).post("/api/auth/register").send(user);
  const loginRes = await request(app).post("/api/auth/login").send({
    email: user.email,
    password: user.password,
  });
  accessToken = loginRes.body.accessToken;
});

afterAll(async () => {
  await UserModel.deleteMany({});
  await DeviceModel.deleteMany({});
  await RefreshTokenModel.deleteMany({});
  await TelemetryModel.deleteMany({});
});

describe("Ingest API tests", () => {
  it("should ingest telemetry data", async () => {
    const res = await request(app)
      .post("/api/ingest")
      .send({
        deviceId: "test-device-123",
        ts: new Date().toISOString(),
        tds: 100,
        ph: 7,
        tempC: 25,
        flowLpm: 10,
        tankPct: 50,
        raw: "rawdata",
      });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("ok", true);
  });
});

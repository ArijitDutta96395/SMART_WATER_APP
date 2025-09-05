import request from "supertest";
import { createApp } from "../src/app";
import { connectDB } from "../src/db/mongoose";
import { UserModel } from "../src/models/user.model";
import { DeviceModel } from "../src/models/device.model";
import { RefreshTokenModel } from "../src/models/refreshToken.model";

let app: any;
let accessToken: string;

beforeAll(async () => {
  await connectDB(process.env.MONGO_URI || "mongodb://localhost:27017/smartwater_test");
  app = createApp();
  // Clean up test database
  await UserModel.deleteMany({});
  await DeviceModel.deleteMany({});
  await RefreshTokenModel.deleteMany({});

  // Create a test user and get access token
  const user = {
    email: "devices@test.com",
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
});

describe("Devices API tests", () => {
  it("should list devices for authenticated user", async () => {
    const res = await request(app)
      .get("/api/devices")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("devices");
  });

  it("should claim a device with valid claim code", async () => {
    // First, create a device in the database
    const device = await DeviceModel.create({
      deviceId: "test-device-123",
      provisioning: {
        claimCodeHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92", // sha256 of "123456"
        claimed: false,
      },
    });

    const res = await request(app)
      .post("/api/devices/claim")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        deviceId: "test-device-123",
        claimCode: "123456",
      });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("ok", true);
    expect(res.body).toHaveProperty("device");
  });

  it("should not claim a device with invalid claim code", async () => {
    const res = await request(app)
      .post("/api/devices/claim")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        deviceId: "test-device-123",
        claimCode: "wrongcode",
      });
    expect(res.statusCode).toBe(403);
  });
});

import request from "supertest";
import { createApp } from "../src/app";
import { connectDB } from "../src/db/mongoose";
import { UserModel } from "../src/models/user.model";
import { RefreshTokenModel } from "../src/models/refreshToken.model";

let app: any;

beforeAll(async () => {
  await connectDB(process.env.MONGO_URI || "mongodb://localhost:27017/smartwater_test");
  app = createApp();
  // Clean up test database
  await UserModel.deleteMany({});
  await RefreshTokenModel.deleteMany({});
});

afterAll(async () => {
  await UserModel.deleteMany({});
  await RefreshTokenModel.deleteMany({});
});

describe("Auth API tests", () => {
  const user = {
    email: "auth@test.com",
    password: "password123",
    name: "Test User",
  };

  it("should register a new user", async () => {
    const res = await request(app).post("/api/auth/register").send(user);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("user");
    expect(res.body.user).toHaveProperty("email", user.email);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
  });

  it("should not register a user with existing email", async () => {
    const res = await request(app).post("/api/auth/register").send(user);
    expect(res.statusCode).toBe(409);
  });

  it("should login with correct credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: user.password,
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
  });

  it("should not login with incorrect credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "wrongpassword",
    });
    expect(res.statusCode).toBe(401);
  });

  it("should refresh access token with valid refresh token", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: user.password,
    });
    const refreshToken = loginRes.body.refreshToken;
    const res = await request(app).post("/api/auth/refresh").send({ refreshToken });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
  });

  it("should logout and revoke refresh token", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: user.password,
    });
    const refreshToken = loginRes.body.refreshToken;
    const res = await request(app).post("/api/auth/logout").send({ refreshToken });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("ok", true);
  });
});

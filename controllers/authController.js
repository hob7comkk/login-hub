import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Client from "../models/Client.js";

const signAccess = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || "my_super_secret_key_2024", {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "1d"
  });

const signRefresh = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET || "my_super_secret_refresh_key_2024", { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d" });

export const login = asyncHandler(async (req, res) => {
  const { identifier, passwordOrTracking, username, password, trackingNumber, licenseNumber } = req.body;

  const adminUsername = username || identifier;
  const adminPassword = password || passwordOrTracking;
  const clientIdentifier = licenseNumber || trackingNumber || identifier;

  const admin = await Admin.findOne({ username: adminUsername });

  if (admin) {
    if (!adminPassword) return res.status(400).json({ message: "Password required for admin" });
    const ok = await admin.comparePassword(adminPassword);

    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const payload = { id: admin._id, role: admin.role, type: "admin" };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, 
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7
    });

    return res.json({ 
      accessToken, 
      token: accessToken, 
      user: { id: admin._id, username: admin.username, role: admin.role, type: "admin" },
      admin: { id: admin._id, username: admin.username, role: admin.role, type: "admin" }
    });
  }

  let client = null;
  if (clientIdentifier) {
    client = await Client.findOne({ licenseNumber: clientIdentifier, isDeleted: false });
  }
  if (!client && clientIdentifier) {
    client = await Client.findOne({ trackingNumber: clientIdentifier, isDeleted: false });
  }

  if (client) {

    const payload = { id: client._id, role: "client", type: "client" };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7
    });
    return res.json({ 
      accessToken, 
      token: accessToken,
      user: { id: client._id, trackingNumber: client.trackingNumber, role: "client", type: "client" },
      client: { id: client._id, trackingNumber: client.trackingNumber, role: "client", type: "client" }
    });
  }

  res.status(401).json({ message: "User not found" });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ message: "No refresh token" });
  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const newAccess = signAccess({ id: payload.id, role: payload.role, type: payload.type });
    res.json({ accessToken: newAccess });
  } catch (err) {
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out" });
});

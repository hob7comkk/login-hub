import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import Admin from "../models/Admin.js";
import Client from "../models/Client.js";

const createError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

export const protect = asyncHandler(async (req, res, next) => {
  const auth = req.headers.authorization?.split(" ")[1];
  if (!auth) throw createError(401, "Not authorized");

  try {
    const payload = jwt.verify(auth, process.env.JWT_SECRET || "my_super_secret_key_2024");
    // attach minimal user info
    req.user = { id: payload.id, role: payload.role || payload.type, type: payload.type };

    next();
  } catch (err) {
    throw createError(401, "Invalid or expired token");
  }
});

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) return next(createError(401, "Not authorized"));
    const effectiveRole = req.user.role || req.user.type; // support tokens that store role as type

    if (!allowedRoles.includes(effectiveRole)) {

      return next(createError(403, "Forbidden"));
    }
    next();
  };
};
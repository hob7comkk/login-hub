import express from "express";
import { login, refresh, logout } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/login", login);

router.post("/admin/login", (req, res, next) => {

  req.body = {
    identifier: req.body.username,
    passwordOrTracking: req.body.password
  };
  login(req, res, next);
});

router.post("/client/login", (req, res, next) => {

  req.body = {
    identifier: req.body.licenseNumber || req.body.trackingNumber,
    licenseNumber: req.body.licenseNumber,
    trackingNumber: req.body.trackingNumber,
    passwordOrTracking: null
  };
  login(req, res, next);
});

router.post("/refresh", refresh);

router.post("/logout", protect, logout);

export default router;
import express from "express";
import {
  createClient,
  getClients,
  getClientById,
  updateClient,
  uploadClientPhoto,
  softDeleteClient
} from "../controllers/clientController.js";
import { uploadClientDocument, listClientDocuments, deleteClientDocument, updateClientDocument } from "../controllers/documentController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/cloudinaryUpload.js";

const router = express.Router();

// Client verification without login - checks all data at once
router.post("/verify-without-login", async (req, res) => {
  try {
    const { licenseNumber, fullName, nationalIdOrPassport, nationality, dateOfBirth } = req.body;
    
    if (!licenseNumber || !fullName || !nationalIdOrPassport || !nationality || !dateOfBirth) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const Client = (await import("../models/Client.js")).default;
    
    // Find client by license number or tracking number
    let client = await Client.findOne({ licenseNumber: licenseNumber, isDeleted: false });
    
    if (!client) {
      client = await Client.findOne({ trackingNumber: licenseNumber, isDeleted: false });
    }

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }
    

    // Verify all personal data matches
    const matches =
      (client.fullName || "").trim() === fullName.trim() &&
      (client.nationalIdOrPassport || "").trim() === nationalIdOrPassport.trim() &&
      (client.nationality || "").trim() === nationality.trim() &&
      (client.dateOfBirth || "").trim() === dateOfBirth.trim();


    if (!matches) {
      return res.status(400).json({ message: "Verification failed" });
    }
    

    // If verification successful, login the client
    const jwt = await import("jsonwebtoken");
    const signAccess = (payload) =>
      jwt.default.sign(payload, process.env.JWT_SECRET || "my_super_secret_key_2024", { expiresIn: process.env.JWT_EXPIRES || "1d" });
    const signRefresh = (payload) =>
      jwt.default.sign(payload, process.env.JWT_REFRESH_SECRET || "my_super_secret_refresh_key_2024", { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d" });

    const payload = { id: client._id, role: "client", type: "client" };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);
    
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // Set to false for development
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7
    });

    return res.json({ 
      success: true,
      accessToken, 
      token: accessToken,
      user: { id: client._id, trackingNumber: client.trackingNumber, role: "client", type: "client" },
      client: { id: client._id, trackingNumber: client.trackingNumber, role: "client", type: "client" }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Client self-verification of personal fields after login
router.post("/verify", protect, authorize("client"), async (req, res) => {
  try {
    const { fullName, nationalIdOrPassport, nationality, dateOfBirth } = req.body;
    if (!fullName || !nationalIdOrPassport || !nationality || !dateOfBirth) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const clientId = req.user.id;
    const client = await (await import("../models/Client.js")).default.findById(clientId);
    if (!client || client.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }

    const matches =
      (client.fullName || "").trim() === fullName.trim() &&
      (client.nationalIdOrPassport || "").trim() === nationalIdOrPassport.trim() &&
      (client.nationality || "").trim() === nationality.trim() &&
      (client.dateOfBirth || "").trim() === dateOfBirth.trim();

    if (!matches) {
      return res.status(400).json({ message: "Verification failed" });
    }

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Protected: admin actions only for create/update/delete/list
router.post("/", protect, authorize("admin"), upload.single("photo"), createClient);
router.get("/", protect, authorize("admin"), getClients);

// Documents routes
router.get("/:clientId/documents", protect, authorize("admin", "client"), listClientDocuments);
router.post(
  "/:clientId/documents",
  protect,
  authorize("admin"),
  upload.single("file"),
  uploadClientDocument
);
router.delete(
  "/:clientId/documents/:index",
  protect,
  authorize("admin"),
  deleteClientDocument
);
router.patch(
  "/:clientId/documents/:index",
  protect,
  authorize("admin"),
  updateClientDocument
);
router.get("/:id", protect, authorize("admin", "client"), getClientById);
router.put("/:id", protect, authorize("admin"), upload.single("photo"), updateClient);
router.put("/upload/:id", protect, authorize("admin"), uploadClientPhoto);
router.delete("/:id", protect, authorize("admin"), softDeleteClient);

export default router;
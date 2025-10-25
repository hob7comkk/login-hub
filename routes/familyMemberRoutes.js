import express from "express";
import {
  createFamilyMember,
  getFamilyMembersByClient,
  getFamilyMemberById,
  updateFamilyMember,
  deleteFamilyMember,
  deleteFamilyMemberDocument,
  updateFamilyMemberDocument
} from "../controllers/familyMemberController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/cloudinaryUpload.js";
const router = express.Router();

// Create family member (superadmin only)
router.post("/", protect, authorize("admin"), createFamilyMember);

// Get all family members for a client (admin or the client themselves)
router.get("/client/:clientId", protect, authorize("admin", "client"), getFamilyMembersByClient);

// Get single family member
router.get("/:id", protect, authorize("admin", "client"), getFamilyMemberById);

// Update family member
router.put("/:id", protect, authorize("admin"), upload.single("photo"), updateFamilyMember);

// Delete family member
router.delete("/:id", protect, authorize("admin"), deleteFamilyMember);

// Delete family member document by visible index (soft delete)
router.delete("/:id/documents/:index", protect, authorize("admin"), deleteFamilyMemberDocument);

// Update family member document metadata by visible index
router.patch("/:id/documents/:index", protect, authorize("admin"), updateFamilyMemberDocument);

export default router;

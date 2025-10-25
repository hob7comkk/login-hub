import express from "express";
import {
  createClientStatement,
  getClientStatementsByClient,
  getClientStatementById,
  updateClientStatement,
  deleteClientStatement
} from "../controllers/clientStatementController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/:clientId", protect, authorize("admin"), createClientStatement);

router.get("/:clientId", protect, authorize("admin"), getClientStatementsByClient);

router.get("/", protect, authorize("admin"), getClientStatementById);

router.put("/:id", protect, authorize("admin"), updateClientStatement);

router.delete("/:id", protect, authorize("admin"), deleteClientStatement);

export default router;

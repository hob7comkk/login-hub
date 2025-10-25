import express from "express";
import {
  getClientStagesController,
  updateStageStatusController,
  updateStageDetailsController,
  updateStageLinkController,
  updateStageNotesAndActionsController,
  createClientStagesController,
  getStageTemplatesController,
  updateStageCustomDescription
} from "../controllers/stageController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ====== Template Routes (must come first to avoid conflict with /:stageId routes) ======
// جلب قوالب المراحل
router.get("/templates", protect, authorize("admin"), getStageTemplatesController);

// تحديث قالب مرحلة (للأدمن فقط)
router.put("/templates/:templateId", protect, authorize("admin"), async (req, res) => {
  try {
    const { templateId } = req.params;
    const { descriptionAr, descriptionEn } = req.body;
    
    const StageTemplate = (await import("../models/StageTemplate.js")).default;
    const template = await StageTemplate.findByIdAndUpdate(
      templateId,
      { descriptionAr, descriptionEn },
      { new: true, runValidators: true }
    );
    
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }
    
    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ====== Client Stage Routes ======
// جلب مراحل عميل معين (للأدمن والعميل)
router.get("/client/:clientId", protect, getClientStagesController);

// إنشاء مراحل لعميل جديد (للأدمن فقط)
router.post("/client/:clientId/create", protect, authorize("admin"), createClientStagesController);

// ====== Stage Update Routes ======
// تحديث حالة المرحلة (للأدمن فقط)
router.put("/:stageId/status", protect, authorize("admin"), updateStageStatusController);

// تحديث تفاصيل المرحلة (للأدمن فقط)
router.put("/:stageId/details", protect, authorize("admin"), updateStageDetailsController);

// تحديث اللينك (للأدمن فقط)
router.put("/:stageId/link", protect, authorize("admin"), updateStageLinkController);

// تحديث الملاحظات والإجراءات (للأدمن فقط)
router.put("/:stageId/notes-actions", protect, authorize("admin"), updateStageNotesAndActionsController);

// تحديث الوصف المخصص للمرحلة (للأدمن فقط)
router.put("/:stageId/custom-description", protect, authorize("admin"), updateStageCustomDescription);

export default router;
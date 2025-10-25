import {
  createClientStages,
  getClientStages,
  updateStageStatus,
  updateStageDetails,
  updateStageLink,
  updateStageNotesAndActions,
  openNextStage
} from "../services/stageService.js";
import StageTemplate from "../models/StageTemplate.js";
import ClientStage from "../models/ClientStage.js";

export const getClientStagesController = async (req, res) => {
  try {
    const { clientId } = req.params;
    const stages = await getClientStages(clientId);
    const mapped = (stages || []).map((stg) => {
      const tpl = stg.stageTemplateId || {};
      return {
        _id: stg._id,
        clientId: stg.clientId,
        stageTemplateId: tpl && tpl._id ? {
          _id: tpl._id,
          titleEn: tpl.name,
          name: tpl.name,
          nameAr: tpl.nameAr,
          order: tpl.order,
          mode: tpl.mode,
          defaultLink: tpl.defaultLink ?? null,
          flagUrl: tpl.flagUrl ?? null,
          headline: tpl.headline ?? "",
          description: tpl.description ?? "",
          descriptionAr: tpl.descriptionAr ?? "",
        } : null,
        order: stg.order,
        stageStatus: stg.stageStatus,
        status: stg.stageStatus,
        title: tpl.name,
        headline: tpl.headline ?? "",
        link: stg.link ?? null,
        details: (() => {
          const details = { ...(stg.details || {}) };
          if (details.startDate === "Invalid Date" || details.startDate === "undefined" || details.startDate === "null") {
            details.startDate = "";
          }
          if (details.completionDate === "Invalid Date" || details.completionDate === "undefined" || details.completionDate === "null") {
            details.completionDate = "";
          }
          return details;
        })(),
        notes: stg.notes || "",
        customDescription: stg.customDescription || "",
        actions: stg.actions || { asylumSeekerActions: "", lawyerActions: "" },
        lastUpdated: stg.lastUpdated,
        createdAt: stg.createdAt,
        updatedAt: stg.updatedAt,
      };
    });
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStageStatusController = async (req, res) => {
  try {
    const { stageId } = req.params;
    const { status } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageStatus(stageId, status, updatedBy);
    
    if (status === "completed") {
      await openNextStage(updatedStage.clientId, updatedStage.order);
    }
    
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStageDetailsController = async (req, res) => {
  try {
    const { stageId } = req.params;
    const { customDescription, ...details } = req.body; 
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageDetails(stageId, details, updatedBy);
    
    if (customDescription !== undefined) {
      await ClientStage.findByIdAndUpdate(
        stageId,
        { 
          customDescription: customDescription === "" ? null : customDescription,
          lastUpdated: new Date(),
          updatedBy: req.user.id
        }
      );
    }
    
    const finalStage = await ClientStage.findById(stageId).populate('stageTemplateId');
    
    res.json({ success: true, stage: finalStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStageLinkController = async (req, res) => {
  try {
    const { stageId } = req.params;
    const { link } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageLink(stageId, link, updatedBy);
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStageNotesAndActionsController = async (req, res) => {
  try {
    const { stageId } = req.params;
    const { notes, actions } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageNotesAndActions(stageId, notes, actions, updatedBy);
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createClientStagesController = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    const clientStages = await createClientStages(clientId);
    res.json({ success: true, stages: clientStages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStageCustomDescription = async (req, res) => {
  try {
    const { stageId } = req.params;
    const { customDescription } = req.body;


    const stage = await ClientStage.findByIdAndUpdate(
      stageId,
      { 
        customDescription: customDescription !== undefined ? (customDescription === "" ? null : customDescription) : null,
        lastUpdated: new Date(),
        updatedBy: req.user.id
      },
      { new: true }
    ).populate('stageTemplateId');

    if (!stage) {
      return res.status(404).json({ success: false, message: 'Stage not found' });
    }

    res.json({ success: true, stage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStageTemplatesController = async (req, res) => {
  try {
    const templates = await StageTemplate.find().sort({ order: 1 });
    res.json({ success: true, templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
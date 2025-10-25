import StageTemplate from "../models/StageTemplate.js";
import ClientStage from "../models/ClientStage.js";

export const createClientStages = async (clientId) => {
  try {

    const stageTemplates = await StageTemplate.find().sort({ order: 1 });
    
    if (stageTemplates.length === 0) {

      return [];
    }

    const clientStages = stageTemplates.map(template => ({
      clientId,
      stageTemplateId: template._id,
      order: template.order,
      stageStatus: "pending",
      details: {
        responsibleAuthority: "",
        stage: "",
        stageStatus: "pending",
        internalReferenceNumber: "",
        temporaryTrackingNumber: "",
        startDate: "",
        completionDate: "",
        authorizedBy: ""
      },
      link: template.defaultLink,
      notes: "",
      actions: {
        asylumSeekerActions: "",
        lawyerActions: ""
      }
    }));

    await ClientStage.insertMany(clientStages);

    return clientStages;
  } catch (error) {

    throw error;
  }
};

export const getClientStages = async (clientId) => {
  try {
    const clientStages = await ClientStage.find({ clientId })
      .populate({
        path: 'stageTemplateId',
        select: 'name nameAr mode order defaultLink flagUrl headline description'
      })
      .sort({ order: 1 })
      .lean();
    
    return clientStages;
  } catch (error) {

    throw error;
  }
};

export const updateStageStatus = async (clientStageId, newStatus, updatedBy) => {
  try {
    const updatedStage = await ClientStage.findByIdAndUpdate(
      clientStageId,
      { 
        stageStatus: newStatus,
        'details.stageStatus': newStatus,
        lastUpdated: new Date(),
        updatedBy
      },
      { new: true }
    ).populate('stageTemplateId');
    
    return updatedStage;
  } catch (error) {

    throw error;
  }
};

export const updateStageDetails = async (clientStageId, details, updatedBy) => {
  try {
    
    const allowedStatuses = ["pending", "under_review", "completed", "suspended"];
    const mapToAllowed = (val) => {
      if (!val || typeof val !== "string") return undefined;
      const v = val.trim().toLowerCase();

      if (v === "مكتمل") return "completed";
      if (v === "معلق") return "suspended";
      if (v === "جاري المراجعة" || v === "جاري المراجعه") return "under_review";

      if (v === "completed") return "completed";
      if (v === "suspended") return "suspended";
      if (v === "under review" || v === "under_review") return "under_review";
      if (v === "pending") return "pending";
      return allowedStatuses.includes(v) ? v : undefined;
    };
    
    const updatePayload = {
      lastUpdated: new Date(),
      updatedBy
    };

    if (details) {
      let nextDetails = { ...details };
      
      const stageStatusValue = details.stageStatus || details.status;
      const normalized = mapToAllowed(stageStatusValue);
      
      if (normalized) {
        updatePayload.stageStatus = normalized;
        nextDetails.stageStatus = normalized;
      }
      
      const { notes, actions, ...cleanDetails } = nextDetails;
      
      if (cleanDetails.startDate !== undefined) {
        if (cleanDetails.startDate === "Invalid Date" || cleanDetails.startDate === "undefined" || cleanDetails.startDate === "null") {
          cleanDetails.startDate = "";
        }
      }
      if (cleanDetails.completionDate !== undefined) {
        if (cleanDetails.completionDate === "Invalid Date" || cleanDetails.completionDate === "undefined" || cleanDetails.completionDate === "null") {
          cleanDetails.completionDate = "";
        }
      }
      
      updatePayload.details = cleanDetails;
      
      if (notes !== undefined) {
        updatePayload.notes = notes;
      }
      
      if (actions !== undefined) {
        updatePayload.actions = actions;
      }
    }

    
    const updatedStage = await ClientStage.findByIdAndUpdate(
      clientStageId,
      updatePayload,
      { new: true }
    ).populate('stageTemplateId');
    
    
    return updatedStage;
  } catch (error) {
    throw error;
  }
};

export const updateStageLink = async (clientStageId, link, updatedBy) => {
  try {
    const updatedStage = await ClientStage.findByIdAndUpdate(
      clientStageId,
      { 
        link,
        lastUpdated: new Date(),
        updatedBy
      },
      { new: true }
    ).populate('stageTemplateId');
    
    return updatedStage;
  } catch (error) {

    throw error;
  }
};

export const updateStageNotesAndActions = async (clientStageId, notes, actions, updatedBy) => {
  try {
    const updatedStage = await ClientStage.findByIdAndUpdate(
      clientStageId,
      { 
        notes,
        actions,
        lastUpdated: new Date(),
        updatedBy
      },
      { new: true }
    ).populate('stageTemplateId');
    
    return updatedStage;
  } catch (error) {

    throw error;
  }
};

export const openNextStage = async (clientId, currentStageOrder) => {
  try {
    const nextStage = await ClientStage.findOne({
      clientId,
      order: currentStageOrder + 1,
      stageStatus: "pending"
    }).populate('stageTemplateId');

    if (nextStage) {
      nextStage.stageStatus = "under_review";
      nextStage.lastUpdated = new Date();
      await nextStage.save();
      return nextStage;
    }
    
    return null;
  } catch (error) {

    throw error;
  }
};

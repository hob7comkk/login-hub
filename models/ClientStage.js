import mongoose from "mongoose";

const clientStageSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client",
    required: true
  },
  stageTemplateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StageTemplate",
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  stageStatus: {
    type: String,
    enum: ["pending", "under_review", "completed", "suspended"],
    default: "pending"
  },
  details: {
    responsibleAuthority: { type: String, default: "" },
    stage: { type: String, default: "" },
    stageStatus: { type: String, default: "pending" },
    internalReferenceNumber: { type: String, default: "" },
    temporaryTrackingNumber: { type: String, default: "" },
    startDate: { type: String, default: "" },
    completionDate: { type: String, default: "" },
    authorizedBy: { type: String, default: "" },
    paymentEntity: { type: String, default: "" },
    requiredAmount: { type: String, default: "" }
  },
  link: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    default: ""
  },
  customDescription: {
    type: String,
    default: ""
  },
  actions: {
    asylumSeekerActions: { type: String, default: "" },
    lawyerActions: { type: String, default: "" }
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
}, {
  timestamps: true
});

clientStageSchema.index({ clientId: 1, stageTemplateId: 1 }, { unique: true });

export default mongoose.model("ClientStage", clientStageSchema);

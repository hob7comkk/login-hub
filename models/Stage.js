import mongoose from "mongoose";

const StageDetailsSchema = new mongoose.Schema({
  stageStatus: {
    type: String,
    enum: ["pending", "under_review", "suspended", "completed"],
    default: "pending"
  },
  responsibleAuthority: String,
  internalReferenceNumber: String,
  temporaryTrackingNumber: String,
  startDate: Date,
  completionDate: Date,
  authorizedBy: String,
  asylumSeekerActions: String,
  lawyerActions: String,
  notes: String
}, { _id: false });

const StageSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true, index: true },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: "StageTemplate" },
  order: { type: Number, required: true },
  stageName: { type: String, required: true },
  mode: { type: String, enum: ["link", "full"], default: "full" },
  link: { type: String, default: null },
  details: { type: StageDetailsSchema, default: () => ({}) }
}, { timestamps: true });

StageSchema.index({ clientId: 1, order: 1 }, { unique: true });

export default mongoose.model("Stage", StageSchema);

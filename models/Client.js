import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  type: { 
    type: String, 
    enum: ["pdf", "image", "document", "profile"],
    default: "document"
  },
  nameAr: String,
  nameEn: String,
  clientDate: String,
  ownerDate: String,
  familyMemberId: { type: mongoose.Schema.Types.ObjectId, ref: "FamilyMember" },
  uploadedAt: { type: Date, default: Date.now },
  size: Number,
  format: String,
  isActive: { type: Boolean, default: true }
}, { _id: false });

const clientSchema = new mongoose.Schema(
  {
    fileName: { type: String },
    fullName: { type: String },
    dateOfBirth: { type: String },
    nationalIdOrPassport: String,
    nationality: String,
    residence: String,
    maritalStatus: String,
    familyOrder: Number,
    educationLevel: String,
    licenseNumber: String,
    fieldOfStudy: String,
    currentJob: String,
    previousJob: String,
    healthStatus: String,
    religionSect: String,
    roleInFile: String,
    embassy: String,
    trackingNumber: String,
    fileCategory: String,
    fileType: String,
    registrationDate: String,
    openDate: String,
    closeDate: String,
    status: {
      type: String,
      enum: ["completed", "suspended", "under_review", "rejected"],
      default: "under_review"
    },
    finalDecisionDate: String,
    result: {
      type: String,
      enum: ["Approved", "Rejected"]
    },
    clientStatement: String,
    photo: String,
    notes: String,
    documents: [documentSchema],
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Client", clientSchema);

import mongoose from "mongoose";

const familyMemberSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true
    },
    fullName: { type: String, required: true },

    dateOfBirth: { type: String },
    nationalIdOrPassport: String,
    nationality: String,
    residence: String,
    maritalStatus: String,
    familyOrder: Number,
    educationLevel: String,
    fieldOfStudy: String,
    currentJob: String,
    previousJob: String,
    healthStatus: String,
    religionSect: String,
    roleInFile: String,
    photo: String,
    documents: [
      {
        name: String,
        url: String,
        type: { type: String, enum: ["pdf", "image", "document"], default: "document" },
        nameAr: String,
        nameEn: String,
        clientDate: String,
        ownerDate: String,
        uploadedAt: { type: Date, default: Date.now },
        size: Number,
        format: String,
        isActive: { type: Boolean, default: true }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("FamilyMember", familyMemberSchema);

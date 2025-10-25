import mongoose from "mongoose";

const stageTemplateSchema = new mongoose.Schema({
  order: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  nameAr: {
    type: String,
    required: true
  },
  mode: {
    type: String,
    enum: ["full", "link"],
    required: true
  },
  defaultLink: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: ""
  },
  descriptionAr: {
    type: String,
    default: ""
  },
  flagUrl: {
    type: String,
    default: null
  },
  headline: {
    type: String,
    default: ""
  }
}, {
  timestamps: true
});

export default mongoose.model("StageTemplate", stageTemplateSchema);
import asyncHandler from "express-async-handler";
import StageTemplate from "../models/StageTemplate.js";

export const getTemplates = asyncHandler(async (req, res) => {
  const templates = await StageTemplate.find({}).sort({ order: 1 });
  res.json(templates);
});

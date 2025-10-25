import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "../models/Admin.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb+srv://c27952001_db_user:L0nl0HGzUhB3fauv@cluster0.rgvtbea.mongodb.net/client");

    const existingAdmin = await Admin.findOne({ username: "filetrack_gate7" });
    if (existingAdmin) {
      return;
    }

    const admin = new Admin({
      username: "filetrack_gate7",
      password: "V9r!t7qL#x2Fz8mW",
      role: "admin"
    });

    await admin.save();
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();

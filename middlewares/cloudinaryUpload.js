import multer from "multer";
import cloudinary from "../utils/cloudinary.js";
import { Readable } from "stream";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/") || file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only image and PDF files are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

export const uploadToCloudinary = async (file, folder = "client-management/photos") => {
  return new Promise((resolve, reject) => {

    if (!file.buffer) {
      reject(new Error('No file buffer provided'));
      return;
    }

    const base64String = file.buffer.toString('base64');
    const dataUri = `data:${file.mimetype};base64,${base64String}`;

    cloudinary.uploader.upload(
      dataUri,
      {
        folder: folder,

        resource_type: "auto",
        public_id: `${Date.now()}_${Math.random().toString(36).substring(7)}`,
        quality: "auto",
        fetch_format: "auto"
      },
      (error, result) => {
        if (error) {

          reject(error);
        } else {

          resolve(result);
        }
      }
    );
  });
};

export default upload;

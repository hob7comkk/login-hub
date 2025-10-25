import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

// Delete file from Cloudinary by public_id
export const deleteFromCloudinary = async (publicId) => {
  try {
    if (!publicId) return null;
    
    const result = await cloudinary.uploader.destroy(publicId);

    return result;
  } catch (error) {

    throw error;
  }
};

// Delete multiple files from Cloudinary
export const deleteMultipleFromCloudinary = async (publicIds) => {
  try {
    if (!publicIds || publicIds.length === 0) return [];
    
    const results = await Promise.all(
      publicIds.map(async (publicId) => {
        try {
          return await cloudinary.uploader.destroy(publicId);
        } catch (error) {

          return null;
        }
      })
    );
    
    return results.filter(result => result !== null);
  } catch (error) {

    throw error;
  }
};

// Extract public_id from Cloudinary URL
export const extractPublicIdFromUrl = (url) => {
  if (!url) return null;
  
  try {

    // Extract public_id from URL like: https://res.cloudinary.com/{cloud_name}/image/upload/v{version}/{folder}/{filename}.{extension}
    
    if (!url.includes('/upload/')) {

      return null;
    }
    
    // Split after upload/ to get the path part
    const pathAfterUpload = url.split('/upload/')[1];

    // Remove file extension to get public_id (the full path without extension)
    const lastDotIndex = pathAfterUpload.lastIndexOf('.');
    const publicId = lastDotIndex !== -1 ? 
      pathAfterUpload.substring(0, lastDotIndex) : 
      pathAfterUpload;

    return publicId;
  } catch (error) {

    return null;
  }
};

export default cloudinary;

import Client from "../models/Client.js";
import FamilyMember from "../models/FamilyMember.js";
import ClientStage from "../models/ClientStage.js";
import { uploadToCloudinary } from "../middlewares/cloudinaryUpload.js";
import { createClientStages } from "../services/stageService.js";
import { deleteFromCloudinary, deleteMultipleFromCloudinary, extractPublicIdFromUrl } from "../utils/cloudinary.js";
import asyncHandler from "express-async-handler";

export const createClient = async (req, res) => {
  try {

    let photoUrl = undefined;
    
    if (req.file) {

      try {
        const cloudinaryResult = await uploadToCloudinary(req.file, "client-management/client-photos");
        photoUrl = cloudinaryResult.secure_url;

      } catch (uploadError) {

        return res.status(500).json({ message: "Error uploading photo to Cloudinary" });
      }
    } else {

    }
    
    const clientData = {
      ...req.body,
      photo: photoUrl
    };

    const client = await Client.create(clientData);

    try {
      await createClientStages(client._id);

    } catch (stageError) {

    }
    
    res.status(201).json(client);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

export const getClients = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const totalClients = await Client.countDocuments({ isDeleted: false });
  const totalPages = Math.ceil(totalClients / limit);

  const clients = await Client.find({ isDeleted: false })
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 }); // Sort by newest first

  res.json({
    clients,
    pagination: {
      currentPage: page,
      totalPages,
      totalClients,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      limit
    }
  });
});

export const getClientById = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client || client.isDeleted) {
    return res.status(404).json({ message: "Client not found" });
  }
  res.json(client);
});

export const updateClient = async (req, res) => {
  try {

    let photoUrl = req.body.photo; // Keep existing photo if no new one uploaded
    
    if (req.file) {
      try {
        const cloudinaryResult = await uploadToCloudinary(req.file, "client-management/client-photos");
        photoUrl = cloudinaryResult.secure_url;
      } catch (uploadError) {

        return res.status(500).json({ message: "Error uploading photo to Cloudinary" });
      }
    }
    
    // Parse stringified JSON fields back to objects/arrays
    const parsedBody = { ...req.body };
    
    // Handle documents field specifically
    if (parsedBody.documents && typeof parsedBody.documents === 'string') {

      try {
        parsedBody.documents = JSON.parse(parsedBody.documents);

      } catch (parseError) {

        delete parsedBody.documents;
      }
    }
    
    // Handle any other embedded fields that might be stringified
    // Notes and clientStatement should remain as strings, not parsed as JSON
    const embeddedFields = ['familyMembers', 'stages'];
    embeddedFields.forEach(field => {
      if (parsedBody[field] && typeof parsedBody[field] === 'string') {
        try {
          parsedBody[field] = JSON.parse(parsedBody[field]);
        } catch (parseError) {

          delete parsedBody[field];
        }
      }
    });

    const updateData = {
      ...parsedBody,
      photo: photoUrl
    };


    const updatedClient = await Client.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!updatedClient || updatedClient.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }
    
    
    res.json(updatedClient);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

// Upload client photo
export const uploadClientPhoto = async (req, res) => {
  try {
    const { clientId, files } = req.body;
    
    if (!clientId || !files || !files.length) {
      return res.status(400).json({ message: "Client ID and files are required" });
    }

    // Find the client
    const client = await Client.findById(clientId);
    if (!client || client.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }

    // For now, we'll just update the client with a placeholder
    // In a real implementation, you'd upload to Cloudinary or similar service
    const updatedClient = await Client.findByIdAndUpdate(
      clientId,
      { photo: `uploaded_${Date.now()}.jpg` }, // Placeholder
      { new: true }
    );

    res.json(updatedClient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Soft delete client
export const softDeleteClient = async (req, res) => {
  try {
    const clientId = req.params.id;
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    const publicIdsToDelete = [];
    
    if (client.photo) {
      const photoPublicId = extractPublicIdFromUrl(client.photo);
      if (photoPublicId) {
        publicIdsToDelete.push(photoPublicId);
      }
    }
    
    if (client.documents && Array.isArray(client.documents)) {
      client.documents.forEach(doc => {
        if (doc.url) {
          const docPublicId = extractPublicIdFromUrl(doc.url);
          if (docPublicId) {
            publicIdsToDelete.push(docPublicId);
          }
        }
      });
    }
    
    const familyMembers = await FamilyMember.find({ clientId });
    for (const member of familyMembers) {
      if (member.photo) {
        const memberPhotoPublicId = extractPublicIdFromUrl(member.photo);
        if (memberPhotoPublicId) {
          publicIdsToDelete.push(memberPhotoPublicId);
        }
      }
      
      if (member.documents && Array.isArray(member.documents)) {
        member.documents.forEach(doc => {
          if (doc.url) {
            const memberDocPublicId = extractPublicIdFromUrl(doc.url);
            if (memberDocPublicId) {
              publicIdsToDelete.push(memberDocPublicId);
            }
          }
        });
      }
    }

    if (publicIdsToDelete.length > 0) {
      try {
        await deleteMultipleFromCloudinary(publicIdsToDelete);

      } catch (cloudinaryError) {

      }
    }
    
    const deleted = await Client.findByIdAndDelete(clientId);
    
    try {
      await Promise.all([
        FamilyMember.deleteMany({ clientId }),
        ClientStage.deleteMany({ clientId }),
      ]);

    } catch (cascadeErr) {

    }
    
    return res.json({ 
      message: "Client records and Cloudinary files",
      deletedFiles: publicIdsToDelete.length 
    });
  } catch (error) {

    return res.status(500).json({ message: error.message });
  }
};

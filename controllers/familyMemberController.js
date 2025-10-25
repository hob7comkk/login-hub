import FamilyMember from "../models/FamilyMember.js";
import Client from "../models/Client.js";
import { uploadToCloudinary } from "../middlewares/cloudinaryUpload.js";
import { deleteMultipleFromCloudinary, extractPublicIdFromUrl } from "../utils/cloudinary.js";

// Create new family member
export const createFamilyMember = async (req, res) => {
  try {
    const { clientId } = req.body;

    // Check if client exists
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    const familyMember = await FamilyMember.create(req.body);
    res.status(201).json(familyMember);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all family members for a specific client
export const getFamilyMembersByClient = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    // If user is a client, they can only access their own family members
    if (req.user.role === "client" && req.user.id !== clientId) {
      return res.status(403).json({ message: "You can only access your own family members" });
    }
    
    const members = await FamilyMember.find({ clientId });

    res.json(members);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

// Get single family member by ID
export const getFamilyMemberById = async (req, res) => {
  try {

    const familyMember = await FamilyMember.findById(req.params.id);
    if (!familyMember) {

      return res.status(404).json({ message: "Family member not found" });
    }
// If user is a client, they can only access their own family members
    if (req.user.role === "client") {

      // Convert both to strings for comparison (ObjectId vs string issue)
      const userIdStr = req.user.id.toString();
      const clientIdStr = familyMember.clientId.toString();

      if (userIdStr !== clientIdStr) {

        return res.status(403).json({ message: "You can only access your own family members" });
      }

    }

    res.json(familyMember);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

// Update family member
export const updateFamilyMember = async (req, res) => {
  try {
    let photoUrl = req.body.photo; // Keep existing photo if no new one uploaded
    
    // Upload new photo to Cloudinary if provided
    if (req.file) {
      try {
        const cloudinaryResult = await uploadToCloudinary(req.file, "client-management/family-photos");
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
    const embeddedFields = ['notes', 'additionalInfo'];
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
    
    const updatedMember = await FamilyMember.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!updatedMember) {
      return res.status(404).json({ message: "Family member not found" });
    }
    res.json(updatedMember);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

// Delete family member
export const deleteFamilyMember = async (req, res) => {
  try {
    const memberId = req.params.id;
    const member = await FamilyMember.findById(memberId);
    
    if (!member) {
      return res.status(404).json({ message: "Family member not found" });
    }

    // Collect Cloudinary public IDs for deletion
    const publicIdsToDelete = [];
    
    // 1. Delete family member photo
    if (member.photo) {
      const photoPublicId = extractPublicIdFromUrl(member.photo);
      if (photoPublicId) {
        publicIdsToDelete.push(photoPublicId);

      }
    }
    
    // 2. Delete family member documents
    if (member.documents && Array.isArray(member.documents)) {
      member.documents.forEach(doc => {
        if (doc.url) {
          const docPublicId = extractPublicIdFromUrl(doc.url);
          if (docPublicId) {
            publicIdsToDelete.push(docPublicId);

          }
        }
      });
    }

    // Delete files from Cloudinary
    if (publicIdsToDelete.length > 0) {
      try {
        await deleteMultipleFromCloudinary(publicIdsToDelete);

      } catch (cloudinaryError) {

        // Continue with database deletion even if Cloudinary deletion fails
      }
    }
    
    // Delete the member from database
    const deletedMember = await FamilyMember.findByIdAndDelete(memberId);
    
    res.json({ 
      message: "Family member deleted successfully with Cloudinary files",
      deletedFiles: publicIdsToDelete.length 
    });
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
};

// Delete a document from a family member by active index
// DELETE /family-members/:id/documents/:index
export const deleteFamilyMemberDocument = async (req, res) => {
  try {
    const { id, index } = req.params; // id = family member id
    const member = await FamilyMember.findById(id);
    if (!member) {
      return res.status(404).json({ message: "Family member not found" });
    }
    const activeIndex = Number(index);
    const allDocs = member.documents || [];
    const activeDocs = allDocs
      .map((d, i) => ({ d, i }))
      .filter((x) => x.d.isActive !== false);
    if (Number.isNaN(activeIndex) || activeIndex < 0 || activeIndex >= activeDocs.length) {
      return res.status(400).json({ message: "Invalid document index" });
    }
    const realIndex = activeDocs[activeIndex].i;
    member.documents.splice(realIndex, 1);
    await member.save();
    return res.json({ message: "Document deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// PATCH /family-members/:id/documents/:index - update metadata of a member document by visible index
export const updateFamilyMemberDocument = async (req, res) => {
  try {
    const { id, index } = req.params; // id = family member id
    const { nameAr, nameEn, clientDate, ownerDate } = req.body;
    const member = await FamilyMember.findById(id);
    if (!member) {
      return res.status(404).json({ message: "Family member not found" });
    }
    const activeIndex = Number(index);
    const allDocs = member.documents || [];
    const activeDocs = allDocs
      .map((d, i) => ({ d, i }))
      .filter((x) => x.d.isActive !== false);
    if (Number.isNaN(activeIndex) || activeIndex < 0 || activeIndex >= activeDocs.length) {
      return res.status(400).json({ message: "Invalid document index" });
    }
    const realIndex = activeDocs[activeIndex].i;
    const doc = member.documents[realIndex];
    if (typeof nameAr !== "undefined") doc.nameAr = nameAr;
    if (typeof nameEn !== "undefined") doc.nameEn = nameEn;
    if (typeof clientDate !== "undefined") doc.clientDate = clientDate;
    if (typeof ownerDate !== "undefined") doc.ownerDate = ownerDate;
    await member.save();
    return res.json({ message: "Document updated", document: doc });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

import Client from "../models/Client.js";
import FamilyMember from "../models/FamilyMember.js";
import { uploadToCloudinary } from "../middlewares/cloudinaryUpload.js";

// POST /clients/:clientId/documents
export const uploadClientDocument = async (req, res) => {
  try {
    const { clientId } = req.params;
    const { familyMemberId, name, type, nameAr, nameEn, clientDate, ownerDate } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Ensure client exists
    const client = await Client.findById(clientId);
    if (!client || client.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }

    // Optional: verify family member belongs to client
    if (familyMemberId) {
      const member = await FamilyMember.findById(familyMemberId);
      if (!member || String(member.clientId) !== String(clientId)) {
        return res.status(400).json({ message: "Invalid family member" });
      }
    }

    // Upload to Cloudinary (supports image/pdf)
    const result = await uploadToCloudinary(
      req.file,
      "client-management/documents"
    );

    // Infer document type
    const mime = req.file.mimetype || "";
    const inferredType = type || (mime === "application/pdf" ? "pdf" : mime.startsWith("image/") ? "image" : "document");

    const doc = {
      name: name || req.file.originalname,
      url: result.secure_url,
      type: inferredType,
      size: req.file.size,
      format: mime,
      uploadedAt: new Date(),
      isActive: true,
      nameAr: nameAr || undefined,
      nameEn: nameEn || undefined,
      clientDate: clientDate || undefined,
      ownerDate: ownerDate || undefined,
    };

    let resultDoc = doc;
    if (familyMemberId) {
      // Store on family member documents
      const member = await FamilyMember.findByIdAndUpdate(
        familyMemberId,
        { $push: { documents: doc } },
        { new: true }
      );
      return res.status(201).json({ message: "Uploaded", document: doc, familyMember: member });
    } else {
      // Store on client documents
      const updated = await Client.findByIdAndUpdate(
        clientId,
        { $push: { documents: doc } },
        { new: true }
      );
      return res.status(201).json({ message: "Uploaded", document: doc, client: updated });
    }
  } catch (error) {

    return res.status(500).json({ message: error.message });
  }
};

// GET /clients/:clientId/documents
export const listClientDocuments = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    // If user is client, they can only access their own documents
    if (req.user.role === 'client' || req.user.type === 'client') {
      if (String(req.user.id) !== String(clientId)) {
        return res.status(403).json({ message: "Forbidden: Cannot access other client's documents" });
      }
    }
    
    const client = await Client.findById(clientId);
    if (!client || client.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }
    const activeDocs = (client.documents || []).filter((d) => d.isActive !== false);
    return res.json(activeDocs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// DELETE /clients/:clientId/documents/:index (hard delete)
export const deleteClientDocument = async (req, res) => {
  try {
    const { clientId, index } = req.params;
    const client = await Client.findById(clientId);
    if (!client || client.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }
    const activeIndex = Number(index);
    const allDocs = client.documents || [];
    const activeDocs = allDocs
      .map((d, i) => ({ d, i }))
      .filter((x) => x.d.isActive !== false);
    if (Number.isNaN(activeIndex) || activeIndex < 0 || activeIndex >= activeDocs.length) {
      return res.status(400).json({ message: "Invalid document index" });
    }
    const realIndex = activeDocs[activeIndex].i;
    client.documents.splice(realIndex, 1);
    await client.save();
    return res.json({ message: "Document deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// PATCH /clients/:clientId/documents/:index to update document metadata
export const updateClientDocument = async (req, res) => {
  try {
    const { clientId, index } = req.params;
    const { nameAr, nameEn, clientDate, ownerDate } = req.body;
    const client = await Client.findById(clientId);
    if (!client || client.isDeleted) {
      return res.status(404).json({ message: "Client not found" });
    }
    const activeIndex = Number(index);
    const allDocs = client.documents || [];
    const activeDocs = allDocs
      .map((d, i) => ({ d, i }))
      .filter((x) => x.d.isActive !== false);
    if (Number.isNaN(activeIndex) || activeIndex < 0 || activeIndex >= activeDocs.length) {
      return res.status(400).json({ message: "Invalid document index" });
    }
    const realIndex = activeDocs[activeIndex].i;
    const doc = client.documents[realIndex];
    if (typeof nameAr !== "undefined") doc.nameAr = nameAr;
    if (typeof nameEn !== "undefined") doc.nameEn = nameEn;
    if (typeof clientDate !== "undefined") doc.clientDate = clientDate;
    if (typeof ownerDate !== "undefined") doc.ownerDate = ownerDate;

    await client.save();
    return res.json({ message: "Document updated", document: doc });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


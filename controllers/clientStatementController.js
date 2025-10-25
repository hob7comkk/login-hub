import ClientStatement from "../models/ClientStatement.js";
import Client from "../models/Client.js";

export const createClientStatement = async (req, res) => {
  try {
    const { clientId } = req.params;

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    let statement = await ClientStatement.findOne({ clientId });
    
    if (statement) {

      statement = await ClientStatement.findByIdAndUpdate(
        statement._id,
        { ...req.body, clientId },
        { new: true, runValidators: true }
      );
    } else {

      statement = await ClientStatement.create({ ...req.body, clientId });
    }
    
    res.status(201).json({ data: statement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClientStatementsByClient = async (req, res) => {
  try {
    const { clientId } = req.params;
    const statement = await ClientStatement.findOne({ clientId });
    
    if (!statement) {
      return res.status(404).json({ message: "Client statement not found" });
    }
    
    res.json({ data: statement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getClientStatementById = async (req, res) => {
  try {
    const statement = await ClientStatement.findById(req.params.id);
    if (!statement) {
      return res.status(404).json({ message: "Client statement not found" });
    }
    res.json(statement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateClientStatement = async (req, res) => {
  try {
    const updatedStatement = await ClientStatement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedStatement) {
      return res.status(404).json({ message: "Client statement not found" });
    }
    res.json(updatedStatement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteClientStatement = async (req, res) => {
  try {
    const deletedStatement = await ClientStatement.findByIdAndDelete(req.params.id);
    if (!deletedStatement) {
      return res.status(404).json({ message: "Client statement not found" });
    }
    res.json({ message: "Client statement deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
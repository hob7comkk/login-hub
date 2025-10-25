import mongoose from "mongoose";

const clientStatementSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true
    },
    statement: {
      type: String,
      required: true
    },
    createdBy: {
      type: String,
      default: "admin"
    }
  },
  { timestamps: true }
);

export default mongoose.model("ClientStatement", clientStatementSchema);

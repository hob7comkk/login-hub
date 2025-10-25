import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || "mongodb+srv://c27952001_db_user:L0nl0HGzUhB3fauv@cluster0.rgvtbea.mongodb.net/client", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

  } catch (error) {
    process.exit(1);
  }
};

export default connectDB;
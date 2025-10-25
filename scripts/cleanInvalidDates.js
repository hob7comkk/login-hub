import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ClientStage from '../models/ClientStage.js';

dotenv.config({ path: '../.env' });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
  } catch (error) {
    process.exit(1);
  }
};

const cleanInvalidDates = async () => {
  try {
    
    const stages = await ClientStage.find({
      $or: [
        { 'details.startDate': 'Invalid Date' },
        { 'details.completionDate': 'Invalid Date' },
        { 'details.startDate': 'undefined' },
        { 'details.completionDate': 'undefined' }
      ]
    });
    
    
    let updatedCount = 0;
    
    for (const stage of stages) {
      const updates = {};
      
      if (stage.details.startDate === 'Invalid Date' || stage.details.startDate === 'undefined') {
        updates['details.startDate'] = '';
      }
      
      if (stage.details.completionDate === 'Invalid Date' || stage.details.completionDate === 'undefined') {
        updates['details.completionDate'] = '';
      }
      
      if (Object.keys(updates).length > 0) {
        await ClientStage.findByIdAndUpdate(stage._id, { $set: updates });
        updatedCount++;
      }
    }
    
    
  } catch (error) {
  }
};

const main = async () => {
  await connectDB();
  await cleanInvalidDates();
  await mongoose.disconnect();
  process.exit(0);
};

main();

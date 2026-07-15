import mongoose from "mongoose";

/**
 * Connects to the local MongoDB instance using the URI supplied in .env.
 * Exits the process if the connection fails, since the app cannot function
 * without a database connection.
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://localhost:27017/chatbot";
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;

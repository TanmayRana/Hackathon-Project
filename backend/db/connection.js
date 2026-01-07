import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      console.error(" MONGODB_URI is not defined in .env file");
      process.exit(1);
    }

    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected ✅: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`Error ❌: ${err.message}`);
    process.exit(1);
  }
};

export default connectDB;

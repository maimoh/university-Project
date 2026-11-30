
import mongoose from "mongoose";

export const CheckDBConnection = async () => {
  try {
    const uri = process.env.CONNECTION_URL;

    const result = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });

    console.log("DB connected");
    console.log(result.connection.name);
  } catch (error) {
    console.log("Failed to connect to DB:", error.message);
  }
};

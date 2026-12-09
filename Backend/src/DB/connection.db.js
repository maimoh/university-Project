
import mongoose from "mongoose";

export const CheckDBConnection = async () => {
  const uri = process.env.CONNECTION_URL;
  const result = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 60000,
  });

  console.log("DB connected");
  console.log(result.connection.name);
  return result;
};

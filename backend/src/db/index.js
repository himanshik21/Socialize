import mongoose from "mongoose";
import { env } from "../config/env.js";

mongoose.set("strictQuery", true);

export const connectDB = async () => {
  const conn = await mongoose.connect(env.MONGO_URI, { dbName: env.DB_NAME });
  console.log(`Connected to MongoDB host=${conn.connection.host} db=${conn.connection.name}`);
};

export const disconnectDB = () => mongoose.connection.close();

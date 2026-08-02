import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { ENV } from "./env.js";
import { seedData } from "./seed.js";

let mongoServer;

export const connectDB = async () => {
  try {
    let connected = false;

    // 1. If explicit MONGO_URI is provided in process.env or ENV
    const uriToTry = process.env.MONGO_URI || ENV.MONGO_URI;

    if (uriToTry && !uriToTry.includes("localhost") && !uriToTry.includes("127.0.0.1")) {
      try {
        console.log("Connecting to MONGO_URI...");
        await mongoose.connect(uriToTry, { serverSelectionTimeoutMS: 3000 });
        console.log("Database connected to remote MONGO_URI");
        connected = true;
      } catch (err) {
        console.warn("Could not connect to remote MONGO_URI:", err.message);
      }
    }

    // 2. If local or uriToTry failed/was localhost, try connecting to local mongo with short timeout
    if (!connected && uriToTry && (uriToTry.includes("localhost") || uriToTry.includes("127.0.0.1"))) {
      try {
        await mongoose.connect(uriToTry, { serverSelectionTimeoutMS: 2000 });
        console.log("Database connected to local MongoDB");
        connected = true;
      } catch (err) {
        console.warn("Local MongoDB unavailable, using MongoMemoryServer fallback.");
      }
    }

    // 3. Fallback to MongoMemoryServer if not connected
    if (!connected) {
      console.log("Starting in-memory MongoDB instance...");
      mongoServer = await MongoMemoryServer.create();
      const memUri = mongoServer.getUri();
      await mongoose.connect(memUri);
      console.log("Database connected successfully to MongoMemoryServer!");
    }

    // Seed default data if database is empty
    await seedData();

  } catch (error) {
    console.error(`Error in connectDB:`, error);
  }
};

import dns from "node:dns";
import mongoose from "mongoose";

// Set public DNS locally to resolve MongoDB Atlas SRV records
if (!process.env.VERCEL) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
  if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder("ipv4first");
  }
}

let cachedPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI is not defined in environment variables");
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(mongoUri).catch((error) => {
      cachedPromise = null;
      throw error;
    });
  }

  const conn = await cachedPromise;
  console.log(`DB CONNECTED: ${conn.connection.host}`);
  return conn;
};

import "server-only";
import dns from "node:dns/promises";
import { MongoClient } from "mongodb";

// Configure DNS servers for SRV resolution.
dns.setServers([
  "8.8.8.8",
  "1.1.1.1",
]);


const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not configured");
}

const globalForMongo = globalThis as unknown as {
  authMongoClient?: MongoClient;
};

const client =
  globalForMongo.authMongoClient ??
  new MongoClient(uri, {
    maxPoolSize: 10,
  });

if (process.env.NODE_ENV === "development") {
  globalForMongo.authMongoClient = client;
}

export async function getAuthMongoClient(): Promise<MongoClient> {
  return client.connect();
}
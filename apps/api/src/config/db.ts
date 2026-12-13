import { MongoClient } from 'mongodb'

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);



 const client = new MongoClient(process.env.MONGODB_CONNECTION_STRING as string);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
     return ;
  }
}

export const db = client.db("Raylway_Express")


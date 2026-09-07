import mongoose from 'mongoose';
import { setServers } from "node:dns/promises";
setServers(["1.1.1.1", "8.8.8.8"]);
type ConnectionObject = {
  isConnected?: number;
};

const connection: ConnectionObject = {};

async function dbConnect(): Promise<void> {
  if (connection.isConnected) {
    return;
  }

  try {
    const db = await mongoose.connect(`${process.env.MONGODB_URL}/${process.env.PROJECT_NAME}`);

    connection.isConnected = db.connections[0].readyState;

  } catch (error) {
    process.exit(1);
  }
}

export default dbConnect;
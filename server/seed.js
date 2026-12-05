
import { MongoClient } from "mongodb";

const client = new MongoClient("mongodb://127.0.0.1:27017");

async function seed() {
  try {
    await client.connect();

    const db = client.db("juicestall");
    const collection = db.collection("glasses");

    await collection.deleteMany({});

    await collection.insertMany([
      { name: "Hina", glasses: 2, roll: 247249 },
      { name: "Omar", glasses: 1, roll: 247249 },
      { name: "Sana", glasses: 3, roll: 247249 }
    ]);

    console.log("Juice Stall data inserted successfully.");
  } catch (error) {
    console.log(error);
  } finally {
    await client.close();
  }
}

seed();

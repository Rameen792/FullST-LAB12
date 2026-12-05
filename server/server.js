import express from "express";
import cors from "cors";
import { MongoClient } from "mongodb";

const app = express();
const PORT = 3000;
const PRICE = 49;
const ROLL = 247249;

app.use(cors());
app.use(express.json());

const client = new MongoClient("mongodb://127.0.0.1:27017");

let collection;

async function getMoney() {
  const sales = await collection.find().toArray();
  return sales.reduce((total, item) => total + item.glasses * PRICE, 0);
}

app.get("/glasses", async (req, res) => {
  const sales = await collection.find().toArray();
  res.json({ roll: ROLL, sales, money: await getMoney(), price: PRICE });
});

app.get("/glasses/:name", async (req, res) => {
  const sale = await collection.findOne({ name: req.params.name });

  if (!sale) {
    return res.status(404).json({ roll: ROLL, message: "That name is not at the stall." });
  }

  res.json({ ...sale, money: sale.glasses * PRICE });
});

app.post("/glasses", async (req, res) => {
  const { name, glasses } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ roll: ROLL, message: "Type a name." });
  }

  if (!Number.isInteger(glasses) || glasses < 1) {
    return res.status(400).json({ roll: ROLL, message: "Type a number." });
  }

  await collection.insertOne({
    name: name.trim(),
    glasses,
    roll: ROLL
  });

  res.status(201).json({ roll: ROLL, message: "Sale added.", money: await getMoney() });
});

app.put("/glasses/:name", async (req, res) => {
  const { glasses } = req.body;

  if (!Number.isInteger(glasses) || glasses < 1) {
    return res.status(400).json({ roll: ROLL, message: "Type a number." });
  }

  const result = await collection.updateOne(
    { name: req.params.name },
    { $set: { glasses } }
  );

  if (!result.matchedCount) {
    return res.status(404).json({ roll: ROLL, message: "That name is not at the stall." });
  }

  res.json({ roll: ROLL, message: "Sale updated.", money: await getMoney() });
});

app.delete("/glasses/:name", async (req, res) => {
  const result = await collection.deleteOne({ name: req.params.name });

  if (!result.deletedCount) {
    return res.status(404).json({ roll: ROLL, message: "That name is not at the stall." });
  }

  res.json({ roll: ROLL, message: "Sale removed.", money: await getMoney() });
});

async function startServer() {
  await client.connect();
  collection = client.db("juicestall").collection("glasses");

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
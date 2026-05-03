require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
app.use(cors());
app.use(express.json());
const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-x3a3a4y-shard-00-00.l2iluak.mongodb.net:27017,ac-x3a3a4y-shard-00-01.l2iluak.mongodb.net:27017,ac-x3a3a4y-shard-00-02.l2iluak.mongodb.net:27017/?ssl=true&replicaSet=atlas-xlacbh-shard-0&authSource=admin&appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
let productCollection;
async function run() {
  try {
    await client.connect();
    const db = client.db("productDB");
    productCollection = db.collection("products");
    console.log("MongoDB Connected");
  } catch (err) {
    console.error(err);
  }
}
run();
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

// POST API for adding a new product
app.post("/api/products", async (req, res) => {
  try {
    const product = req.body;
    const result = await productCollection.insertOne(product);
    res.send(result);
  } catch (error) {
    console.error("Error occured!", error);
    res
      .result(500)
      .send({ message: "Error occured! Product addition failed!" });
  }
});

// GET API for fetching all products
app.get("/api/products", async (req, res) => {
  try {
    const result = await productCollection.find().toArray();
    res.send(result);
  } catch (error) {
    console.error("Error occured!", error);
    res
      .status(500)
      .send({ message: "Error occured! Failed to fetch products!" });
  }
});

//GEt API for fetching a single product by ID
app.get("/api/products/:id", async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid product ID!" });
    }

    const result = await productCollection.findOne({ _id: new ObjectId(id) });
    res.send(result);
  } catch (error) {
    console.error("Error occured!", error);
    res
      .status(500)
      .send({ message: "Error occured! Failed to fetch the product!" });
  }
});

//Update API for updating a product
app.put("/api/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { _id, ...rest } = req.body;

    const result = await productCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: rest },
    );
    res.send(result);
  } catch (error) {
    console.error("Error occured!", error);
    res
      .status(500)
      .send({ message: "Error occured! Failed to update the product!" });
  }
});

//DELETE API for deleting a product
app.delete("/api/products/:id", async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid product ID!" });
    }

    const result = await productCollection.deleteOne({ _id: new ObjectId(id) });
    res.send(result);
  } catch (error) {
    console.error("Error occured!", error);
    res
      .status(500)
      .send({ message: "Error occured! Failed to delete the product!" });
  }
});

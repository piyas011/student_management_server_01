import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGO_DB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
const connectedClient = await connectToMongoDB();
const db = connectedClient.db("StudentManagementSystem");
const allStudents = db.collection("allStudents");

app.get("/", (req, res) => {
  res.send({ massage: `Server is running on port ${PORT}` });
});

app.get("/students", async (req, res) => {
  const result = await allStudents.find({}).toArray();
  res.send(result);
});

app.get("/students/:id", async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await allStudents.findOne(query);
  res.send(result);
});

app.patch("/students/:id", async (req, res) => {
  const { id } = req.params;

  const result = await studentCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: req.body,
    },
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({
      error: "Student not found",
    });
  }

  res.json({
    message: "Student updated successfully",
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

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
const studentCollection = db.collection("allStudents");

app.get("/", (req, res) => {
  res.send({ massage: `Server is running on port ${PORT}` });
});

app.post("/students", async (req, res) => {
  try {
    const studentData = req.body;

    const result = await studentCollection.insertOne(studentData);

    res.status(201).send({
      success: true,
      message: "Student added successfully",
      insertedId: result.insertedId,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Failed to add student",
      error: error.message,
    });
  }
});

app.get("/students", async (req, res) => {
  const result = await studentCollection.find({}).toArray();
  res.send(result);
});

app.get("/students/:id", async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await studentCollection.findOne(query);
  res.send(result);
});

app.patch("/students/:id", async (req, res) => {
  const { id } = req.params;

  // Remove _id from update data
  const { _id, ...updateData } = req.body;

  const result = await studentCollection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: updateData,
    },
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({
      error: "Student not found",
    });
  }

  res.status(200).json({
    message: "Student updated successfully",
  });
});

app.delete("/students/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const query = { _id: new ObjectId(id) };

    const result = await studentCollection.deleteOne(query);

    if (result.deletedCount === 0) {
      return res.status(404).send({
        success: false,
        message: "Student not found",
      });
    }

    res.send({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Failed to delete student",
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

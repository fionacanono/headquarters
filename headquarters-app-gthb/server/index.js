import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import Settings from "./models/Settings.js";
import Journal from "./models/Journal.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

// Settings routes
app.get("/api/settings", async (req, res) => {
  let settings = await Settings.findOne({ userId: "default" });
  if (!settings) settings = await Settings.create({ userId: "default" });
  res.json(settings);
});

app.patch("/api/settings", async (req, res) => {
  const settings = await Settings.findOneAndUpdate(
    { userId: "default" },
    { quote: req.body.quote },
    { new: true, upsert: true },
  );
  res.json(settings);
});

// Journal routes
app.get("/api/journal", async (req, res) => {
  const entries = await Journal.find().sort({ updatedAt: -1 });
  res.json(entries);
});

app.get("/api/journal/:id", async (req, res) => {
  const entry = await Journal.findById(req.params.id);
  res.json(entry);
});

app.post("/api/journal", async (req, res) => {
  const entry = await Journal.create({
    title: req.body.title || "Untitled",
    content: req.body.content || "",
  });
  res.json(entry);
});

app.patch("/api/journal/:id", async (req, res) => {
  const entry = await Journal.findByIdAndUpdate(
    req.params.id,
    { ...req.body, updatedAt: new Date() },
    { new: true },
  );
  res.json(entry);
});

app.delete("/api/journal/:id", async (req, res) => {
  await Journal.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

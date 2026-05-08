import mongoose from "mongoose";

const JournalSchema = new mongoose.Schema({
  title: { type: String, default: "Untitled" },
  content: { type: String, default: "" },
  date: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Journal", JournalSchema);

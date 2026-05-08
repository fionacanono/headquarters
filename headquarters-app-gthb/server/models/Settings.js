import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema({
  userId: { type: String, default: "default" },
  quote: { type: String, default: "" },
});

export default mongoose.model("Settings", SettingsSchema);

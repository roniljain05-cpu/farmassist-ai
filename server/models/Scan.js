import mongoose from "mongoose";

const scanSchema = new mongoose.Schema(
  {
    disease: String,
    confidence: Number,
    image_url: String,
    location: String,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Scan", scanSchema);
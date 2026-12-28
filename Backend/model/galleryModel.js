import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Residential", "Commercial", "Industrial", "Maintenance"],
      default: "Residential",
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    post: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Published", "Draft"],
      default: "Published",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Gallery", gallerySchema);

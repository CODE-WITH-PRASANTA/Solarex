import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Blog slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    shortDescription: {
      type: String,
      default: "",
      trim: true,
    },
    featuredImage: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "Solar Energy",
      trim: true,
    },
    author: {
      type: String,
      default: "Solarex Team",
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Blog content is required"],
    },
    metaTitle: {
      type: String,
      default: "",
      trim: true,
    },
    metaDescription: {
      type: String,
      default: "",
      trim: true,
    },
    focusKeyword: {
      type: String,
      default: "",
      trim: true,
    },
    tags: {
      type: String,
      default: "",
      trim: true,
    },
    publishDate: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Published",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Blog", blogSchema);

import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      default: "Solarex Admin",
      trim: true,
    },
    role: {
      type: String,
      default: "Administrator",
      trim: true,
    },
    email: {
      type: String,
      default: "solarexgoldensparxenergy@gmail.com",
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: "8456904181",
      trim: true,
    },
    company: {
      type: String,
      default: "Solarex Golden Sparx Energy",
      trim: true,
    },
    location: {
      type: String,
      default: "Dhenkanal, Odisha",
      trim: true,
    },
    bio: {
      type: String,
      default: "Managing solar installations, packages, blogs, gallery, and team operations.",
      trim: true,
    },
    avatar: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("AdminProfile", profileSchema);

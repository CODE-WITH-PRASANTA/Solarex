import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    gridType: {
      type: String,
      enum: ["On-Grid", "Off-Grid", "Hybrid"],
      default: "On-Grid",
    },
    packageName: {
      type: String,
      required: [true, "Package name is required"],
      trim: true,
    },
    capacity: {
      type: String,
      required: [true, "Capacity is required"],
      trim: true,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
    },
    roofArea: {
      type: String,
      default: "",
      trim: true,
    },
    centralSubsidy: {
      type: String,
      default: "0",
      trim: true,
    },
    stateSubsidy: {
      type: String,
      default: "0",
      trim: true,
    },
    grossEpc: {
      type: String,
      default: "0",
      trim: true,
    },
    netCost: {
      type: String,
      default: "0",
      trim: true,
    },
    modelAvailability: {
      type: String,
      default: "Available",
      trim: true,
    },
    companyName: {
      type: String,
      default: "Solarex Energy",
      trim: true,
    },
    additionalDetails: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Package", packageSchema);

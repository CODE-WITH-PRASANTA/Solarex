import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    finalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    emiPerMonth: {
      type: Number,
      default: 0,
      min: 0,
    },
    subsidyAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    overview: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    type: {
      type: String,
      required: [true, "System type is required"],
      trim: true,
    },
    powerCapacity: {
      type: String,
      required: [true, "Power / capacity is required"],
      trim: true,
    },
    areaRequired: {
      type: String,
      default: "",
      trim: true,
    },
    installationSupport: {
      type: String,
      default: "",
      trim: true,
    },
    warranty: {
      type: String,
      default: "",
      trim: true,
    },
    netMeteringReady: {
      type: String,
      default: "",
      trim: true,
    },
    installationDetails: {
      type: String,
      default: "",
    },
    warrantyDetails: {
      type: String,
      default: "",
    },
    photos: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;

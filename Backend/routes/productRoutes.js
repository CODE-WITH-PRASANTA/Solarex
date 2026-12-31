import express from "express";
import { upload } from "../middleware/upload.js";
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateProductStatus,
  deleteProduct,
} from "../controller/productController.js";

const router = express.Router();

const handleProductPhotos = (req, res, next) => {
  upload.array("photos", 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Each image must be less than 15 MB"
            : err.message || "Invalid image upload",
      });
    }
    next();
  });
};

router.post("/", handleProductPhotos, createProduct);
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.put("/:id", handleProductPhotos, updateProduct);
router.patch("/:id/status", updateProductStatus);
router.delete("/:id", deleteProduct);

export default router;

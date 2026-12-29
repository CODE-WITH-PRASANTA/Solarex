import express from "express";
import {
  createTestimonial,
  getTestimonials,
  toggleTestimonialStatus,
  deleteTestimonial,
} from "../controller/testimonialController.js";

const router = express.Router();

router.post("/", createTestimonial);
router.get("/", getTestimonials);
router.patch("/:id/status", toggleTestimonialStatus);
router.delete("/:id", deleteTestimonial);

export default router;

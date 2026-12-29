import express from "express";
import { verifyUserToken } from "../controller/userController.js";
import {
  createOrder,
  verifyPayment,
  markPaymentFailed,
  retryPayment,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controller/orderController.js";

const router = express.Router();

// Customer protected routes (HttpOnly JWT cookie)
router.post("/create-razorpay-order", verifyUserToken, createOrder);
router.post("/verify-payment", verifyUserToken, verifyPayment);
router.post("/:id/mark-failed", verifyUserToken, markPaymentFailed);
router.post("/:id/retry-payment", verifyUserToken, retryPayment);
router.get("/my-orders", verifyUserToken, getMyOrders);

// Admin panel routes
router.get("/", getAllOrders);
router.patch("/:id/status", updateOrderStatus);

export default router;

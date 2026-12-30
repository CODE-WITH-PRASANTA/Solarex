import crypto from "crypto";
import Order from "../model/Order.js";

const getRazorpayKeys = () => ({
  keyId: process.env.RAZORPAY_KEY_ID || "",
  keySecret: process.env.RAZORPAY_KEY_SECRET || "",
});

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SLX-${datePart}-${randPart}`;
};

const createRazorpayOrderAPI = async ({ amountINR, receipt }) => {
  const { keyId, keySecret } = getRazorpayKeys();
  if (!keyId || !keySecret) {
    throw new Error("Razorpay keys are not configured in Backend/.env");
  }

  const amountPaise = Math.round(Number(amountINR) * 100);
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.description || "Failed to create Razorpay order");
  }
  return data;
};

// POST /api/orders/create-razorpay-order (protected)
export const createOrder = async (req, res) => {
  try {
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    const shippingAddress = req.body.shippingAddress || null;

    if (rawItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (
      !shippingAddress ||
      !String(shippingAddress.fullName || "").trim() ||
      !String(shippingAddress.street || "").trim() ||
      !String(shippingAddress.city || "").trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a delivery address before proceeding to checkout.",
      });
    }

    const items = rawItems.map((item) => ({
      productId: String(item.id ?? item.productId ?? ""),
      name: String(item.name || "Solar Product").trim(),
      category: String(item.category || "").trim(),
      image: String(item.image || ""),
      price: Math.max(0, Number(item.price) || 0),
      quantity: Math.max(1, Number(item.quantity) || 1),
    }));

    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    if (totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order total amount.",
      });
    }

    const orderNumber = generateOrderNumber();
    const razorpayOrder = await createRazorpayOrderAPI({
      amountINR: totalAmount,
      receipt: orderNumber,
    });

    const order = await Order.create({
      user: req.user.id,
      orderNumber,
      items,
      shippingAddress: {
        label: String(shippingAddress.label || "Home").trim(),
        fullName: String(shippingAddress.fullName).trim(),
        phone: String(shippingAddress.phone || "").trim(),
        street: String(shippingAddress.street).trim(),
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state || "Odisha").trim(),
        pincode: String(shippingAddress.pincode || "").trim(),
      },
      totalAmount,
      paymentMethod: "Razorpay",
      paymentStatus: "Pending",
      orderStatus: "Pending",
      razorpayOrderId: razorpayOrder.id,
    });

    return res.status(201).json({
      success: true,
      keyId: getRazorpayKeys().keyId,
      razorpayOrder,
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to initiate payment.",
    });
  }
};

// POST /api/orders/verify-payment (protected)
export const verifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details.",
      });
    }

    const order = orderId
      ? await Order.findOne({ _id: orderId, user: req.user.id })
      : await Order.findOne({ razorpayOrderId: razorpay_order_id, user: req.user.id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const { keySecret } = getRazorpayKeys();
    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isValid =
      expected.length === razorpay_signature.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

    if (!isValid) {
      order.paymentStatus = "Failed";
      await order.save();
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    order.paymentStatus = "Paid";
    order.orderStatus = "Confirmed";
    order.razorpayOrderId = razorpay_order_id;
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paidAt = new Date();
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully! Your order is confirmed.",
      data: order,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed.",
    });
  }
};

// POST /api/orders/:id/mark-failed (protected)
export const markPaymentFailed = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    if (order.paymentStatus !== "Paid") {
      order.paymentStatus = "Failed";
      await order.save();
    }
    return res.status(200).json({
      success: true,
      message: "Order marked as payment failed.",
      data: order,
    });
  } catch (error) {
    console.error("Mark payment failed error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update payment status.",
    });
  }
};

// POST /api/orders/:id/retry-payment (protected)
export const retryPayment = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "This order is already paid.",
      });
    }

    const razorpayOrder = await createRazorpayOrderAPI({
      amountINR: order.totalAmount,
      receipt: `${order.orderNumber}-R`,
    });

    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    return res.status(200).json({
      success: true,
      keyId: getRazorpayKeys().keyId,
      razorpayOrder,
      data: order,
    });
  } catch (error) {
    console.error("Retry payment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retry payment.",
    });
  }
};

// GET /api/orders/my-orders (protected)
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load orders.",
    });
  }
};

// GET /api/orders (Admin Panel — filters paid orders by default when ?paymentStatus=Paid)
export const getAllOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }
    const orders = await Order.find(filter)
      .populate("user", "name email phone city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load orders.",
    });
  }
};

// PATCH /api/orders/:id/status (Admin Panel)
export const updateOrderStatus = async (req, res) => {
  try {
    const allowed = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];
    const { orderStatus } = req.body;
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    ).populate("user", "name email phone city");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${orderStatus}.`,
      data: order,
    });
  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update order status.",
    });
  }
};

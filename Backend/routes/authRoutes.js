import express from "express";
import { login, getMe, verifyToken } from "../controller/authController.js";

const router = express.Router();

router.post("/login", login);
router.get("/me", verifyToken, getMe);

export default router;

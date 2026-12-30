import express from "express";
import { verifyUserToken } from "../controller/userController.js";
import {
  getAddresses,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from "../controller/addressController.js";

const router = express.Router();

router.use(verifyUserToken);

router.get("/", getAddresses);
router.post("/", createAddress);
router.put("/:id", updateAddress);
router.patch("/:id/default", setDefaultAddress);
router.delete("/:id", deleteAddress);

export default router;

import express from "express";
import {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
} from "../controller/contactController.js";

const router = express.Router();

router.post("/", createContact);
router.get("/", getContacts);
router.patch("/:id", updateContactStatus);
router.delete("/:id", deleteContact);

export default router;

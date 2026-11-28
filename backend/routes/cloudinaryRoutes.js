const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  generateUploadSignature,
} = require("../controllers/cloudinaryController");

// Protected Cloudinary upload signature route
router.post("/signature", protect, generateUploadSignature);

module.exports = router;

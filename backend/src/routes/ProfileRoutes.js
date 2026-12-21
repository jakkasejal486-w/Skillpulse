
const express = require("express");
const router = express.Router();

const {
  createProfile,
  getProfile,
  updateProfile,
  deleteProfile
} = require("../controllers/profileController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, createProfile);
router.get("/", authMiddleware, getProfile);
router.put("/", authMiddleware, updateProfile);
router.delete("/", authMiddleware, deleteProfile);

module.exports = router;

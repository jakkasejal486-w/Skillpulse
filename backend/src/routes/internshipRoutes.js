
const express = require("express");
const router = express.Router();

const {
  createInternship,
  getAllInternships,
  getInternshipById,
  updateInternship,
  deleteInternship
} = require("../controllers/internshipController");

// POST - Add internship
router.post("/", createInternship);

// GET - Display all internships
router.get("/", getAllInternships);

// GET - Display internship by ID
router.get("/:id", getInternshipById);

// PUT - Update internship
router.put("/:id", updateInternship);

// DELETE - Delete internship
router.delete("/:id", deleteInternship);

module.exports = router;

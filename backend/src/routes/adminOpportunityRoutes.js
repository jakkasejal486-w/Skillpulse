
const express = require("express");

const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const opportunityController = require("../controllers/adminOpportunityController");

// CREATE OPPORTUNITY
router.post(
    "/",
    authenticateToken,
    adminMiddleware,
    opportunityController.createOpportunity
);

// GET ALL OPPORTUNITIES
router.get(
    "/",
    authenticateToken,
    adminMiddleware,
    opportunityController.getAllOpportunities
);

// GET OPPORTUNITY BY ID
router.get(
    "/:id",
    authenticateToken,
    adminMiddleware,
    opportunityController.getOpportunityById
);

// UPDATE OPPORTUNITY
router.put(
    "/:id",
    authenticateToken,
    adminMiddleware,
    opportunityController.updateOpportunity
);

// APPROVE OR REJECT OPPORTUNITY
router.patch(
    "/:id/status",
    authenticateToken,
    adminMiddleware,
    opportunityController.updateOpportunityStatus
);

// DELETE OPPORTUNITY
router.delete(
    "/:id",
    authenticateToken,
    adminMiddleware,
    opportunityController.deleteOpportunity
);

module.exports = router;

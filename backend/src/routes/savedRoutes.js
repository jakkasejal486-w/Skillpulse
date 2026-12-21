
const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { getOpportunityById } = require("../models/opportunityModel");

const router = express.Router();

// 1. AUTHENTICATION MIDDLEWARE
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Please login first"
        });
    }

    try {
        const token = authHeader.split(" ")[1];

        req.user = jwt.verify(token, process.env.JWT_SECRET);

        if (!req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// 2. VALIDATE OPPORTUNITY ID
const validateOpportunityId = (req, res, next) => {
    const { opportunityId } = req.params;

    if (!opportunityId || !/^[1-9]\d*$/.test(opportunityId)) {
        return res.status(400).json({
            success: false,
            message: "Valid opportunity ID is required"
        });
    }

    next();
};

// 3. SAVE AN OPPORTUNITY
// POST /api/bookmarks/:opportunityId

router.post(
    "/:opportunityId",
    authenticateToken,
    validateOpportunityId,
    async (req, res) => {
        try {
            const { opportunityId } = req.params;
            const userId = req.user.id;

            // Check whether opportunity exists
            const opportunity = await getOpportunityById(opportunityId);

            if (!opportunity) {
                return res.status(404).json({
                    success: false,
                    message: "Opportunity not found"
                });
            }

            // Prevent duplicate bookmarks
            const existingBookmark = await pool.query(
                `SELECT id
                 FROM saved_opportunities
                 WHERE user_id = $1 AND opportunity_id = $2`,
                [userId, opportunityId]
            );

            if (existingBookmark.rows.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Opportunity is already bookmarked"
                });
            }

            // Insert bookmark
            const result = await pool.query(
                `INSERT INTO saved_opportunities
                 (user_id, opportunity_id, created_at)
                 VALUES ($1, $2, CURRENT_TIMESTAMP)
                 ON CONFLICT (user_id, opportunity_id) DO NOTHING
                 RETURNING *`,
                [userId, opportunityId]
            );

            if (result.rowCount === 0) {
                return res.status(409).json({
                    success: false,
                    message: "Opportunity is already bookmarked"
                });
            }

            return res.status(201).json({
                success: true,
                message: "Opportunity bookmarked successfully",
                bookmark: result.rows[0]
            });

        } catch (error) {
            console.error("Bookmark error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to bookmark opportunity"
            });
        }
    }
);

// 4. GET ALL SAVED OPPORTUNITIES
// GET /api/bookmarks

router.get("/", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                s.id AS bookmark_id,
                s.user_id,
                s.opportunity_id,
                s.created_at AS bookmarked_at,
                o.title,
                o.description,
                o.organization,
                o.type,
                o.location,
                o.application_link,
                o.deadline,
                o.status
             FROM saved_opportunities s
             INNER JOIN opportunities o
                ON s.opportunity_id = o.id
             WHERE s.user_id = $1
             ORDER BY s.created_at DESC`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(200).json({
                success: true,
                message: "You have not saved any opportunities yet",
                count: 0,
                savedOpportunities: []
            });
        }

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            savedOpportunities: result.rows
        });

    } catch (error) {
        console.error("Fetch bookmarks error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch saved opportunities"
        });
    }
});

// 5. REMOVE A SAVED OPPORTUNITY
// DELETE /api/bookmarks/:opportunityId

router.delete(
    "/:opportunityId",
    authenticateToken,
    validateOpportunityId,
    async (req, res) => {
        try {
            const { opportunityId } = req.params;
            const userId = req.user.id;

            const result = await pool.query(
                `DELETE FROM saved_opportunities
                 WHERE user_id = $1 AND opportunity_id = $2
                 RETURNING id`,
                [userId, opportunityId]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Bookmark not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Opportunity removed from bookmarks successfully"
            });

        } catch (error) {
            console.error("Remove bookmark error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to remove bookmark"
            });
        }
    }
);

module.exports = router;

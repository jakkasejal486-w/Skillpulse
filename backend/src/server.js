 
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Database connections
const pool = require("./config/db");
const prisma = require("./prisma");

// Existing routes
const authRoutes = require("./routes/auth");
const savedRoutes = require("./routes/savedRoutes");
const adminOpportunityRoutes = require("./routes/adminOpportunityRoutes");
const bookmarkRoutes = require("./routes/bookmarkRoutes");
const profileRoutes = require("./routes/ProfileRoutes");
const internshipRoutes = require("./routes/internshipRoutes");

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// HOME API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Skills Pulse Backend is running!"
    });
});

// POSTGRESQL HEALTH CHECK
app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "PostgreSQL connected successfully!",
            databaseTime: result.rows[0].now
        });
    } catch (error) {
        console.error("Database connection error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// PRISMA DATABASE TEST
app.get("/api/prisma-test", async (req, res) => {
    try {
        await prisma.$connect();

        res.status(200).json({
            success: true,
            message: "Prisma database connected successfully"
        });
    } catch (error) {
        console.error("Prisma connection error:", error);

        res.status(500).json({
            success: false,
            message: "Prisma database connection failed",
            error: error.message
        });
    }
});

// TEST BODY API
app.post("/api/test-body", (req, res) => {
    console.log("RECEIVED BODY:", req.body);

    res.json({
        success: true,
        receivedData: req.body
    });
});

// AUTHENTICATION ROUTES
app.use("/api/auth", authRoutes);

// BOOKMARK ROUTES
app.use("/api/bookmarks", bookmarkRoutes);

// SAVED OPPORTUNITIES ROUTES
app.use("/api/bookmarks", savedRoutes);

// ADMIN OPPORTUNITY ROUTES
app.use("/api/admin/opportunities", adminOpportunityRoutes);

// PROFILE ROUTES
app.use("/api/profile", profileRoutes);

//internshiproutes
app.use("/api/internships", internshipRoutes);


// PUBLIC OPPORTUNITIES ROUTE
app.get("/api/opportunities", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM opportunities
             WHERE LOWER(status) = 'approved'
             ORDER BY created_at DESC`
        );

        res.status(200).json({
            success: true,
            message: "Opportunities fetched successfully",
            data: result.rows,
            pagination: {
                page: 1,
                limit: result.rows.length,
                total: result.rows.length,
                totalPages: 1
            }
        });

    } catch (error) {
        console.error("Fetch opportunities error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch opportunities"
        });
    }
});

// INVALID ROUTE HANDLER
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// GLOBAL ERROR HANDLER
app.use((error, req, res, next) => {
    console.error("Server error:", error);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Skills Pulse server running on port ${PORT}`);
});

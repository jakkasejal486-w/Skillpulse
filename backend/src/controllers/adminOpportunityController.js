
const opportunityModel = require("../models/opportunityModel");

// ALLOWED OPPORTUNITY TYPES
const VALID_TYPES = [
    "job",
    "internship",
    "placement",
    "hackathon",
    "competition",
    "event",
    "government_tender",
    "scholarship"
];

// ALLOWED OPPORTUNITY STATUSES
const VALID_STATUSES = [
    "pending",
    "approved",
    "rejected"
];

// VALIDATE OPPORTUNITY ID
const getValidId = (id) => {
    if (!/^[1-9]\d*$/.test(String(id))) {
        return null;
    }

    const parsedId = Number(id);

    return Number.isSafeInteger(parsedId) ? parsedId : null;
};

// NORMALIZE OPPORTUNITY TYPE
const normalizeType = (type) => {
    if (typeof type !== "string") return "";

    return type.trim().toLowerCase().replace(/[\s-]+/g, "_");
};

// VALIDATE DATE
const isValidDate = (date) => {
    if (typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00.000Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
};

// VALIDATE URL
const isValidUrl = (url) => {
    try {
        const parsed = new URL(url);
        return ["http:", "https:"].includes(parsed.protocol);
    } catch {
        return false;
    }
};

// 1. CREATE OPPORTUNITY
exports.createOpportunity = async (req, res) => {
    console.log("CREATE OPPORTUNITY CONTROLLER HIT");

    try {
        const {
            title,
            description,
            organization,
            type,
            location,
            applicationLink,
            deadline
        } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof organization !== "string" || !organization.trim() ||
            typeof type !== "string" || !type.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, description, organization and type are required"
            });
        }

        const normalizedType = normalizeType(type);

        if (!VALID_TYPES.includes(normalizedType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity type",
                allowedTypes: VALID_TYPES
            });
        }

        if (
            location !== undefined &&
            location !== null &&
            (typeof location !== "string" || !location.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid location"
            });
        }

        if (
            applicationLink !== undefined &&
            applicationLink !== null &&
            (typeof applicationLink !== "string" ||
                !isValidUrl(applicationLink.trim()))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid application link"
            });
        }

        if (
            deadline !== undefined &&
            deadline !== null &&
            !isValidDate(deadline)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid deadline. Use YYYY-MM-DD format"
            });
        }

        const opportunity = await opportunityModel.createOpportunity({
            title: title.trim(),
            description: description.trim(),
            organization: organization.trim(),
            type: normalizedType,
            location: location?.trim() || null,
            applicationLink: applicationLink?.trim() || null,
            deadline: deadline || null
        });

        return res.status(201).json({
            success: true,
            message: "Opportunity created successfully",
            opportunity
        });

    } catch (error) {
        console.error("Create opportunity error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create opportunity"
        });
    }
};


// 2. GET ALL OPPORTUNITIES WITH SEARCH, FILTER AND PAGINATION
exports.getAllOpportunities = async (req, res) => {
    try {
        const {
            search = "",
            type = "",
            status = "",
            page = "1",
            limit = "10"
        } = req.query;

        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isSafeInteger(currentPage) ||
            currentPage < 1 ||
            !Number.isSafeInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        const normalizedType = type ? normalizeType(type) : "";
        const normalizedStatus = status.trim().toLowerCase();

        if (
            normalizedType &&
            !VALID_TYPES.includes(normalizedType)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity type",
                allowedTypes: VALID_TYPES
            });
        }

        if (
            normalizedStatus &&
            !VALID_STATUSES.includes(normalizedStatus)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity status",
                allowedStatuses: VALID_STATUSES
            });
        }

        const result = await opportunityModel.getAllOpportunities({
            search: search.trim(),
            type: normalizedType || null,
            status: normalizedStatus || null,
            page: currentPage,
            limit: pageLimit
        });

        return res.status(200).json({
            success: true,
            message: "Opportunities fetched successfully",
            data: result.opportunities,
            pagination: {
                total: result.total,
                page: currentPage,
                limit: pageLimit,
                totalPages: Math.ceil(result.total / pageLimit)
            }
        });

    } catch (error) {
        console.error("Get opportunities error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch opportunities"
        });
    }
};


// 3. GET SINGLE OPPORTUNITY
exports.getOpportunityById = async (req, res) => {
    try {
        const id = getValidId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        const opportunity =
            await opportunityModel.getOpportunityById(id);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Opportunity fetched successfully",
            opportunity
        });

    } catch (error) {
        console.error("Get opportunity error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch opportunity"
        });
    }
};


// 4. UPDATE OPPORTUNITY (SUPPORTS PARTIAL UPDATES)
exports.updateOpportunity = async (req, res) => {
    console.log("UPDATE OPPORTUNITY CONTROLLER HIT");
    console.log("UPDATE ID:", req.params.id);
    console.log("UPDATE BODY:", req.body);

    try {
        const id = getValidId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        const {
            title,
            description,
            organization,
            type,
            location,
            applicationLink,
            deadline
        } = req.body;

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty"
                });
            }
            updates.title = title.trim();
        }

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Description cannot be empty"
                });
            }
            updates.description = description.trim();
        }

        if (organization !== undefined) {
            if (typeof organization !== "string" || !organization.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Organization cannot be empty"
                });
            }
            updates.organization = organization.trim();
        }

        if (type !== undefined) {
            const normalizedType = normalizeType(type);

            if (!VALID_TYPES.includes(normalizedType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid opportunity type",
                    allowedTypes: VALID_TYPES
                });
            }

            updates.type = normalizedType;
        }

        if (location !== undefined) {
            if (
                location !== null &&
                (typeof location !== "string" || !location.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid location"
                });
            }

            updates.location = location === null ? null : location.trim();
        }

        if (applicationLink !== undefined) {
            if (
                applicationLink !== null &&
                (typeof applicationLink !== "string" ||
                    !isValidUrl(applicationLink.trim()))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid application link"
                });
            }

            updates.applicationLink =
                applicationLink === null ? null : applicationLink.trim();
        }

        if (deadline !== undefined) {
            if (deadline !== null && !isValidDate(deadline)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid deadline. Use YYYY-MM-DD format"
                });
            }

            updates.deadline = deadline;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one field to update"
            });
        }

        const opportunity =
            await opportunityModel.updateOpportunity(id, updates);

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Opportunity updated successfully",
            opportunity
        });

    } catch (error) {
        console.error("Update opportunity error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update opportunity"
        });
    }
};


// 5. APPROVE OR REJECT OPPORTUNITY
exports.updateOpportunityStatus = async (req, res) => {
    try {
        const id = getValidId(req.params.id);
        const { status } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        if (
            typeof status !== "string" ||
            !["approved", "rejected"].includes(status.trim().toLowerCase())
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be either approved or rejected"
            });
        }

        const normalizedStatus = status.trim().toLowerCase();

        const opportunity =
            await opportunityModel.updateOpportunityStatus(
                id,
                normalizedStatus
            );

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: `Opportunity ${normalizedStatus} successfully`,
            opportunity
        });

    } catch (error) {
        console.error("Update opportunity status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update opportunity status"
        });
    }
};


// 6. DELETE OPPORTUNITY
exports.deleteOpportunity = async (req, res) => {
    try {
        const id = getValidId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID"
            });
        }

        const deletedOpportunity =
            await opportunityModel.deleteOpportunity(id);

        if (!deletedOpportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Opportunity deleted successfully",
            opportunity: deletedOpportunity
        });

    } catch (error) {
        console.error("Delete opportunity error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete opportunity"
        });
    }
};

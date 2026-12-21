
const adminMiddleware = (req, res, next) => {
    try {
        // Check whether authenticated user exists
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        // Check admin role
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin privileges required."
            });
        }

        // Authorized admin: continue to next middleware/controller
        next();

    } catch (error) {
        console.error("Admin authorization error:", error);

        return res.status(500).json({
            success: false,
            message: "Authorization failed."
        });
    }
};

module.exports = adminMiddleware;

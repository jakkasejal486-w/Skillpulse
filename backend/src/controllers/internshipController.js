
const pool = require("../config/db");

// 1. ADD NEW INTERNSHIP
exports.createInternship = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      description,
      deadline
    } = req.body;

    if (!title || !company || !location || !description || !deadline) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const result = await pool.query(
      `INSERT INTO opportunities
       (title, organization, location, description, deadline, type, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, company, location, description, deadline, "internship", "approved"]
    );

    res.status(201).json({
      success: true,
      message: "Internship added successfully",
      data: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add internship",
      error: error.message
    });
  }
};


// 2. GET ALL INTERNSHIPS
exports.getAllInternships = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM opportunities
       WHERE type = $1 AND status = $2
       ORDER BY created_at DESC`,
      ["internship", "approved"]
    );

    res.status(200).json({
      success: true,
      message: "Internships fetched successfully",
      count: result.rows.length,
      data: result.rows
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch internships",
      error: error.message
    });
  }
};


// 3. GET INTERNSHIP BY ID
exports.getInternshipById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID"
      });
    }

    const result = await pool.query(
      `SELECT * FROM opportunities
       WHERE id = $1 AND type = $2`,
      [id, "internship"]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Internship details fetched successfully",
      data: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch internship",
      error: error.message
    });
  }
};


// 4. UPDATE INTERNSHIP
exports.updateInternship = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      company,
      location,
      description,
      deadline
    } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID"
      });
    }

    if (!title || !company || !location || !description || !deadline) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const result = await pool.query(
      `UPDATE opportunities
       SET title = $1,
           organization = $2,
           location = $3,
           description = $4,
           deadline = $5,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND type = $7
       RETURNING *`,
      [title, company, location, description, deadline, id, "internship"]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Internship updated successfully",
      data: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update internship",
      error: error.message
    });
  }
};


// 5. DELETE INTERNSHIP
exports.deleteInternship = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID"
      });
    }

    const result = await pool.query(
      `DELETE FROM opportunities
       WHERE id = $1 AND type = $2
       RETURNING *`,
      [id, "internship"]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Internship deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete internship",
      error: error.message
    });
  }
};


const prisma = require("../prisma");

// CREATE PROFILE
exports.createProfile = async (req, res) => {
  try {
    const userId = Number(req.user.id);

    const {
      phone,
      location,
      bio,
      linkedin,
      github,
      portfolio
    } = req.body;

    const profile = await prisma.userProfile.create({
      data: {
        userId,
        phone,
        location,
        bio,
        linkedin,
        github,
        portfolio
      }
    });

    res.status(201).json({
      success: true,
      message: "Profile created successfully",
      profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

 
exports.getProfile = async (req, res) => {
  try {
    const userId = Number(req.user.id);

    const profile = await prisma.userProfile.findUnique({
      where: { userId }
    });

    res.json({
      success: true,
      profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

 
exports.updateProfile = async (req, res) => {
  try {
    const userId = Number(req.user.id);

    const {
      phone,
      location,
      bio,
      linkedin,
      github,
      portfolio
    } = req.body;

    const profile = await prisma.userProfile.update({
      where: { userId },
      data: {
        phone,
        location,
        bio,
        linkedin,
        github,
        portfolio
      }
    });

    res.json({
      success: true,
      message: "Profile updated successfully",
      profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

 
exports.deleteProfile = async (req, res) => {
  try {
    const userId = Number(req.user.id);

    await prisma.userProfile.delete({
      where: { userId }
    });

    res.json({
      success: true,
      message: "Profile deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

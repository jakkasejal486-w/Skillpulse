
const prisma = require("../prisma");

function getUserId(req) {
  return Number(
    req.user?.id ??
    req.user?.user_id ??
    req.user?.userId
  );
}

function getOpportunityId(req) {
  return (
    req.params.opportunityId ??
    req.body?.opportunityId ??
    req.body?.opportunity_id ??
    null
  );
}

// GET ALL BOOKMARKS
async function getBookmarks(req, res) {
  const userId = getUserId(req);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({
      success: false,
      message: "Please login first."
    });
  }

  try {
    const bookmarks = await prisma.saved_opportunities.findMany({
      where: { user_id: userId },
      orderBy: { created_at: "desc" }
    });

    const opportunityIds = bookmarks
      .map(item => Number(item.opportunity_id))
      .filter(id => Number.isSafeInteger(id) && id > 0);

    const opportunities = await prisma.opportunities.findMany({
      where: {
        id: { in: opportunityIds }
      }
    });

    const opportunityMap = new Map(
      opportunities.map(item => [String(item.id), item])
    );

    const savedItems = bookmarks.map(bookmark => {
      const opportunity =
        opportunityMap.get(String(bookmark.opportunity_id)) || {};

      return {
        ...opportunity,
        id: opportunity.id ?? bookmark.opportunity_id,
        opportunityId: bookmark.opportunity_id,
        opportunity_id: bookmark.opportunity_id,
        created_at: bookmark.created_at,
        opportunity,
        isBookmarked: true
      };
    });

    return res.status(200).json({
      success: true,
      message: "Bookmarks fetched successfully.",
      savedItems,
      savedOpportunities: savedItems,
      count: savedItems.length
    });

  } catch (error) {
    console.error("Get bookmarks error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch saved opportunities."
    });
  }
}

// ADD BOOKMARK
async function addBookmark(req, res) {
  const userId = getUserId(req);
  const opportunityId = getOpportunityId(req);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({
      success: false,
      message: "Please login first."
    });
  }

  if (
    opportunityId === null ||
    opportunityId === undefined ||
    String(opportunityId).trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      message: "opportunityId is required."
    });
  }

  try {
    const existing = await prisma.saved_opportunities.findFirst({
      where: {
        user_id: userId,
        opportunity_id: String(opportunityId)
      }
    });

    if (existing) {
      return res.status(200).json({
        success: true,
        alreadyBookmarked: true,
        message: "Opportunity is already bookmarked.",
        bookmark: existing
      });
    }

    const bookmark = await prisma.saved_opportunities.create({
      data: {
        user_id: userId,
        opportunity_id: String(opportunityId)
      }
    });

    return res.status(201).json({
      success: true,
      alreadyBookmarked: false,
      message: "Opportunity bookmarked successfully.",
      bookmark
    });

  } catch (error) {
    console.error("Add bookmark error:", error);

    // Handle duplicate bookmark requests
    if (error.code === "P2002") {
      return res.status(200).json({
        success: true,
        alreadyBookmarked: true,
        message: "Opportunity is already bookmarked."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to bookmark this opportunity."
    });
  }
}

// REMOVE BOOKMARK
async function removeBookmark(req, res) {
  const userId = getUserId(req);
  const opportunityId = getOpportunityId(req);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({
      success: false,
      message: "Please login first."
    });
  }

  if (
    opportunityId === null ||
    opportunityId === undefined ||
    String(opportunityId).trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      message: "opportunityId is required."
    });
  }

  try {
    const existing = await prisma.saved_opportunities.findFirst({
      where: {
        user_id: userId,
        opportunity_id: String(opportunityId)
      }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Bookmark not found."
      });
    }

    const bookmark = await prisma.saved_opportunities.delete({
      where: {
        id: existing.id
      }
    });

    return res.status(200).json({
      success: true,
      message: "Bookmark removed successfully.",
      bookmark
    });

  } catch (error) {
    console.error("Remove bookmark error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove this bookmark."
    });
  }
}

module.exports = {
  getBookmarks,
  addBookmark,
  removeBookmark
};

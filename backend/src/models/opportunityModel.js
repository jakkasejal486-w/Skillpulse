
const prisma = require("../prisma");

// 1. CREATE OPPORTUNITY
const createOpportunity = async (opportunity) => {
    return await prisma.opportunities.create({
        data: {
            title: opportunity.title,
            description: opportunity.description,
            organization: opportunity.organization,
            type: opportunity.type,
            location: opportunity.location,
            application_link: opportunity.applicationLink,
            deadline: opportunity.deadline
                ? new Date(`${opportunity.deadline}T00:00:00.000Z`)
                : null,
            status: "pending"
        }
    });
};

// 2. GET ALL OPPORTUNITIES
const getAllOpportunities = async ({
    search = "",
    type,
    status,
    page = 1,
    limit = 10
}) => {
    const where = {};

    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { organization: { contains: search, mode: "insensitive" } }
        ];
    }

    if (type) {
        where.type = type;
    }

    if (status) {
        where.status = status;
    }

    const [total, opportunities] = await Promise.all([
        prisma.opportunities.count({ where }),

        prisma.opportunities.findMany({
            where,
            orderBy: {
                created_at: "desc"
            },
            skip: (page - 1) * limit,
            take: limit
        })
    ]);

    return {
        opportunities,
        total,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

// 3. GET SINGLE OPPORTUNITY
const getOpportunityById = async (id) => {
    return await prisma.opportunities.findUnique({
        where: { id }
    });
};

// 4. UPDATE OPPORTUNITY
const updateOpportunity = async (id, opportunity) => {
    try {
        const data = {};

        if (opportunity.title !== undefined)
            data.title = opportunity.title;

        if (opportunity.description !== undefined)
            data.description = opportunity.description;

        if (opportunity.organization !== undefined)
            data.organization = opportunity.organization;

        if (opportunity.type !== undefined)
            data.type = opportunity.type;

        if (opportunity.location !== undefined)
            data.location = opportunity.location;

        if (opportunity.applicationLink !== undefined)
            data.application_link = opportunity.applicationLink;

        if (opportunity.deadline !== undefined) {
            data.deadline = opportunity.deadline
                ? new Date(`${opportunity.deadline}T00:00:00.000Z`)
                : null;
        }

        return await prisma.opportunities.update({
            where: { id },
            data: {
                ...data,
                updated_at: new Date()
            }
        });

    } catch (error) {
        if (error.code === "P2025") return null;
        throw error;
    }
};

// 5. APPROVE OR REJECT OPPORTUNITY
const updateOpportunityStatus = async (id, status) => {
    try {
        return await prisma.opportunities.update({
            where: { id },
            data: {
                status,
                updated_at: new Date()
            }
        });

    } catch (error) {
        if (error.code === "P2025") return null;
        throw error;
    }
};

// 6. DELETE OPPORTUNITY
const deleteOpportunity = async (id) => {
    try {
        return await prisma.opportunities.delete({
            where: { id }
        });

    } catch (error) {
        if (error.code === "P2025") return null;
        throw error;
    }
};

module.exports = {
    createOpportunity,
    getAllOpportunities,
    getOpportunityById,
    updateOpportunity,
    updateOpportunityStatus,
    deleteOpportunity
};

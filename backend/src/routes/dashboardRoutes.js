const express = require("express");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
    getRecruiterDashboard,
    getCandidateDashboard,
    getAdminDashboard
} = require("../controllers/dashboardController");

const router = express.Router();


// Recruiter dashboard
router.get(
    "/recruiter",
    protect,
    allowRoles("recruiter"),
    getRecruiterDashboard
);


// Candidate dashboard
router.get(
    "/candidate",
    protect,
    allowRoles("candidate"),
    getCandidateDashboard
);


// Admin dashboard
router.get(
    "/admin",
    protect,
    allowRoles("admin"),
    getAdminDashboard
);


module.exports = router;
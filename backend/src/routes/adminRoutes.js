const express = require("express");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
    getAllUsers,
    getAllJobs,
    getAllApplications,
    closeJob,
    updateUserRole,
    toggleUserStatus,
    resetUserPassword
} = require("../controllers/adminController");

const router = express.Router();


// Get all users
router.get(
    "/users",
    protect,
    allowRoles("admin"),
    getAllUsers
);


// Update user role
router.put(
    "/users/:id/role",
    protect,
    allowRoles("admin"),
    updateUserRole
);


// Activate / deactivate user
router.put(
    "/users/:id/status",
    protect,
    allowRoles("admin"),
    toggleUserStatus
);

// Reset user password

router.put(
    "/users/:id/password",
    protect,
    allowRoles("admin"),
    resetUserPassword
);


// Get all jobs
router.get(
    "/jobs",
    protect,
    allowRoles("admin"),
    getAllJobs
);


// Get all applications
router.get(
    "/applications",
    protect,
    allowRoles("admin"),
    getAllApplications
);


// Close a job
router.put(
    "/jobs/:id/close",
    protect,
    allowRoles("admin"),
    closeJob
);


module.exports = router;
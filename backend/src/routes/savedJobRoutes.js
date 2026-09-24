const express = require("express");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
    saveJob,
    getMySavedJobs,
    removeSavedJob
} = require("../controllers/savedJobController");

const router = express.Router();

// Get my saved jobs
router.get(
    "/my",
    protect,
    allowRoles("candidate"),
    getMySavedJobs
);

// Save a job
router.post(
    "/",
    protect,
    allowRoles("candidate"),
    saveJob
);

// Remove a saved job
router.delete(
    "/:jobId",
    protect,
    allowRoles("candidate"),
    removeSavedJob
);

module.exports = router;
const express = require("express");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
    createJob,
    getJobs,
    getJobById,
    getMyJobs,
    updateMyJob,
    closeMyJob
} = require("../controllers/jobController");

const router = express.Router();


// Get all active jobs
router.get(
    "/",
    getJobs
);


// Recruiter views their own jobs
router.get(
    "/recruiter/my",
    protect,
    allowRoles("recruiter", "admin"),
    getMyJobs
);


// Recruiter updates their own job
router.put(
    "/recruiter/:id",
    protect,
    allowRoles("recruiter"),
    updateMyJob
);


// Recruiter closes their own job
router.put(
    "/recruiter/:id/close",
    protect,
    allowRoles("recruiter"),
    closeMyJob
);


// Get a single job
router.get(
    "/:id",
    getJobById
);


// Create a job - recruiter/admin only
router.post(
    "/",
    protect,
    allowRoles("recruiter", "admin"),
    createJob
);


module.exports = router;
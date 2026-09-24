const express = require("express");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    applyForJob,
    getRecruiterApplications,
    updateApplicationStatus,
    getMyApplications
} = require("../controllers/applicationController");

const router = express.Router();


// Recruiter views applications
router.get(
    "/recruiter",
    protect,
    allowRoles("recruiter", "admin"),
    getRecruiterApplications
);


// Candidate views their applications
router.get(
    "/my",
    protect,
    allowRoles("candidate"),
    getMyApplications
);


// Recruiter updates application status
router.put(
    "/:id/status",
    protect,
    allowRoles("recruiter", "admin"),
    updateApplicationStatus
);


// Candidate applies for a job
router.post(
    "/",
    protect,
    allowRoles("candidate"),
    (req, res, next) => {
        upload.single("resume")(req, res, (error) => {

            if (error) {

                if (error.code === "LIMIT_FILE_SIZE") {
                    return res.status(413).json({
                        success: false,
                        message: "Resume file must be 5 MB or smaller"
                    });
                }

                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            next();
        });
    },
    applyForJob
);


module.exports = router;
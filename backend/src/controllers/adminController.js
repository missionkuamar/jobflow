const mongoose = require("mongoose");
const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");

// ===============================
// GET ALL USERS
// ===============================

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("GET ALL USERS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// UPDATE USER ROLE
// ===============================

const updateUserRole = async (req, res) => {
    try {

        // Validate user ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const { role } = req.body || {};

        // Validate role
        if (!role) {
            return res.status(400).json({
                success: false,
                message: "Role is required"
            });
        }

        const allowedRoles = [
            "candidate",
            "recruiter",
            "admin"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid role. Allowed roles: candidate, recruiter, admin"
            });
        }

        // Prevent admin from changing their own role
        if (req.params.id === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.role = role;

        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                isActive: updatedUser.isActive
            }
        });

    } catch (error) {
        console.error(
            "UPDATE USER ROLE ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// TOGGLE USER ACTIVE STATUS
// ===============================

const toggleUserStatus = async (req, res) => {
    try {

        // Validate user ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent admin from deactivating themselves
        if (
            user._id.toString() ===
            req.user.id.toString()
        ) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own account status"
            });
        }

        user.isActive = !user.isActive;

        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            message: updatedUser.isActive
                ? "User activated successfully"
                : "User deactivated successfully",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                isActive: updatedUser.isActive
            }
        });

    } catch (error) {
        console.error(
            "TOGGLE USER STATUS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// GET ALL JOBS
// ===============================

const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find()
            .populate(
                "recruiter",
                "name email role"
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: jobs.length,
            jobs
        });

    } catch (error) {
        console.error("GET ALL JOBS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// GET ALL APPLICATIONS
// ===============================

const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate(
                "candidate",
                "name email profile"
            )
            .populate(
                "job",
                "title company location status recruiter"
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error(
            "GET ALL APPLICATIONS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// CLOSE A JOB
// ===============================

const closeJob = async (req, res) => {
    try {

        // Validate job ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(
            req.params.id
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        if (job.status === "closed") {
            return res.status(400).json({
                success: false,
                message: "Job is already closed"
            });
        }

        job.status = "closed";

        const updatedJob = await job.save();

        res.status(200).json({
            success: true,
            message: "Job closed successfully",
            job: updatedJob
        });

    } catch (error) {
        console.error("CLOSE JOB ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// ===============================
// RESET USER PASSWORD
// ===============================

const resetUserPassword = async (req, res) => {
    try {

        // Validate user ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const { password } = req.body || {};

        // Validate password
        if (!password) {
            return res.status(400).json({
                success: false,
                message: "Password is required"
            });
        }

        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        // Find user
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Set new password
        // User model pre-save hook will hash it
        user.password = password;

        await user.save();

        res.status(200).json({
            success: true,
            message: "User password reset successfully"
        });

    } catch (error) {
        console.error(
            "RESET USER PASSWORD ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    getAllUsers,
    getAllJobs,
    getAllApplications,
    closeJob,
    updateUserRole,
    toggleUserStatus,
    resetUserPassword
};
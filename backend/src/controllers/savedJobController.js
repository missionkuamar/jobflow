const mongoose = require("mongoose");
const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");

// ===============================
// SAVE A JOB
// ===============================

const saveJob = async (req, res) => {
    try {
        const { jobId } = req.body || {};

        // Check job ID
        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: "Job ID is required"
            });
        }

        // Validate job ID
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        // Check whether job exists
        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        // Check whether job is already saved
        const existingSavedJob = await SavedJob.findOne({
            job: jobId,
            candidate: req.user.id
        });

        if (existingSavedJob) {
            return res.status(409).json({
                success: false,
                message: "Job already saved"
            });
        }

        // Save job
        const savedJob = await SavedJob.create({
            job: jobId,
            candidate: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Job saved successfully",
            savedJob
        });

    } catch (error) {
        console.error("SAVE JOB ERROR:", error);

        // Handle duplicate save race condition
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Job already saved"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// GET MY SAVED JOBS
// ===============================

const getMySavedJobs = async (req, res) => {
    try {
        const savedJobs = await SavedJob.find({
            candidate: req.user.id
        })
            .populate(
                "job",
                "title company description location salary jobType experienceLevel skills deadline status"
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: savedJobs.length,
            savedJobs
        });

    } catch (error) {
        console.error("GET SAVED JOBS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// REMOVE SAVED JOB
// ===============================

const removeSavedJob = async (req, res) => {
    try {

        // Validate job ID
        if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const savedJob = await SavedJob.findOneAndDelete({
            job: req.params.jobId,
            candidate: req.user.id
        });

        if (!savedJob) {
            return res.status(404).json({
                success: false,
                message: "Saved job not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Job removed from saved jobs"
        });

    } catch (error) {
        console.error(
            "REMOVE SAVED JOB ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    saveJob,
    getMySavedJobs,
    removeSavedJob
};
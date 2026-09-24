const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const cloudinary = require("../config/cloudinary");
const Notification = require("../models/Notification");

// ===============================
// APPLY FOR A JOB
// ===============================

const applyForJob = async (req, res) => {
    try {
        const {
            jobId,
            coverLetter
        } = req.body;

        // Check job ID
        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: "Job ID is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        // Validate cover letter
        if (
            coverLetter !== undefined &&
            (
                typeof coverLetter !== "string" ||
                coverLetter.length > 2000
            )
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Cover letter must be a string with a maximum of 2000 characters"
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

        // Check whether job is still active
        if (job.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "This job is no longer active"
            });
        }

        // Check deadline
        if (new Date() > new Date(job.deadline)) {
            return res.status(400).json({
                success: false,
                message: "Application deadline has passed"
            });
        }

        // Check duplicate application
        const existingApplication =
            await Application.findOne({
                job: jobId,
                candidate: req.user.id
            });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        // Resume URL
        let resumeUrl = "";

        // Upload resume to Cloudinary
        if (req.file) {
            const uploadResult =
                await new Promise((resolve, reject) => {
                    const uploadStream =
                        cloudinary.uploader.upload_stream(
                            {
                                folder: "jobflow/resumes",
                                resource_type: "raw",
                                format: "pdf"
                            },
                            (error, result) => {
                                if (error) {
                                    reject(error);
                                } else {
                                    resolve(result);
                                }
                            }
                        );

                    uploadStream.end(req.file.buffer);
                });

            resumeUrl = uploadResult.secure_url;
        }

        // Create application
        const application = await Application.create({
            job: jobId,
            candidate: req.user.id,
            coverLetter: coverLetter || "",
            resume: resumeUrl
        });

        // Create notification for recruiter
        await Notification.create({
            recipient: job.recruiter,
            type: "application_submitted",
            title: "New application received",
            message:
                `A candidate has applied for your ${job.title} position.`,
            application: application._id,
            job: job._id
        });

        res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            application
        });

    } catch (error) {
        console.error("APPLY JOB ERROR:", error);

        // Handle duplicate application race condition
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// GET APPLICATIONS FOR RECRUITER
// ===============================

const getRecruiterApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate({
                path: "job",
                match: {
                    recruiter: req.user.id
                },
                select: "title company location"
            })
            .populate(
                "candidate",
                "name email profile"
            )
            .sort({ createdAt: -1 });

        // Remove applications whose job
        // does not belong to this recruiter
        const recruiterApplications =
            applications.filter(
                (application) => application.job !== null
            );

        res.status(200).json({
            success: true,
            count: recruiterApplications.length,
            applications: recruiterApplications
        });

    } catch (error) {
        console.error(
            "GET RECRUITER APPLICATIONS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// UPDATE APPLICATION STATUS
// ===============================

const updateApplicationStatus = async (req, res) => {
    try {

        // Validate application ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const { status } = req.body || {};

        // Allowed application statuses
        const allowedStatuses = [
            "applied",
            "shortlisted",
            "interview",
            "selected",
            "rejected"
        ];

        // Check status
        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Status is required"
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

        // Find application
        const application =
            await Application.findById(req.params.id)
                .populate("job")
                .populate(
                    "candidate",
                    "name email"
                );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        // Check that this job belongs to the recruiter
        if (
            application.job.recruiter.toString() !==
            req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "You do not have permission to update this application"
            });
        }

        // Update status
        application.status = status;

        const updatedApplication =
            await application.save();


        // Create notification for candidate
        await Notification.create({
            recipient: application.candidate._id,
            type: "application_status",
            title: "Application status updated",
            message:
                `Your application for ${application.job.title} has been ${status}.`,
            application: application._id,
            job: application.job._id
        });

        res.status(200).json({
            success: true,
            message:
                "Application status updated successfully",
            application: updatedApplication
        });

    } catch (error) {
        console.error(
            "UPDATE APPLICATION STATUS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// GET MY APPLICATIONS
// ===============================

const getMyApplications = async (req, res) => {
    try {
        const applications =
            await Application.find({
                candidate: req.user.id
            })
                .populate(
                    "job",
                    "title company location jobType experienceLevel"
                )
                .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error(
            "GET MY APPLICATIONS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    applyForJob,
    getRecruiterApplications,
    updateApplicationStatus,
    getMyApplications
};
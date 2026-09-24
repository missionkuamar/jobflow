const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const SavedJob = require("../models/SavedJob");


// GET RECRUITER DASHBOARD
const getRecruiterDashboard = async (req, res) => {
    try {
        const recruiterId = req.user.id;

        const jobs = await Job.find({
            recruiter: recruiterId
        });

        const jobIds = jobs.map((job) => job._id);

        const applications = await Application.find({
            job: { $in: jobIds }
        });

        const totalJobs = jobs.length;

        const activeJobs = jobs.filter(
            (job) => job.status === "active"
        ).length;

        const closedJobs = jobs.filter(
            (job) => job.status === "closed"
        ).length;

        const totalApplications = applications.length;

        const appliedApplications = applications.filter(
            (application) => application.status === "applied"
        ).length;

        const shortlistedApplications = applications.filter(
            (application) => application.status === "shortlisted"
        ).length;

        const interviewApplications = applications.filter(
            (application) => application.status === "interview"
        ).length;

        const selectedApplications = applications.filter(
            (application) => application.status === "selected"
        ).length;

        const rejectedApplications = applications.filter(
            (application) => application.status === "rejected"
        ).length;

        res.status(200).json({
            success: true,

            jobs: {
                total: totalJobs,
                active: activeJobs,
                closed: closedJobs
            },

            applications: {
                total: totalApplications,
                applied: appliedApplications,
                shortlisted: shortlistedApplications,
                interview: interviewApplications,
                selected: selectedApplications,
                rejected: rejectedApplications
            }
        });

    } catch (error) {
        console.error(
            "GET RECRUITER DASHBOARD ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET CANDIDATE DASHBOARD
const getCandidateDashboard = async (req, res) => {
    try {
        const candidateId = req.user.id;

        const applications = await Application.find({
            candidate: candidateId
        });

        const savedJobsCount = await SavedJob.countDocuments({
            candidate: candidateId
        });

        const totalApplications = applications.length;

        const appliedApplications = applications.filter(
            (application) => application.status === "applied"
        ).length;

        const shortlistedApplications = applications.filter(
            (application) => application.status === "shortlisted"
        ).length;

        const interviewApplications = applications.filter(
            (application) => application.status === "interview"
        ).length;

        const selectedApplications = applications.filter(
            (application) => application.status === "selected"
        ).length;

        const rejectedApplications = applications.filter(
            (application) => application.status === "rejected"
        ).length;

        res.status(200).json({
            success: true,

            applications: {
                total: totalApplications,
                applied: appliedApplications,
                shortlisted: shortlistedApplications,
                interview: interviewApplications,
                selected: selectedApplications,
                rejected: rejectedApplications
            },

            savedJobs: {
                total: savedJobsCount
            }
        });

    } catch (error) {
        console.error(
            "GET CANDIDATE DASHBOARD ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET ADMIN DASHBOARD
const getAdminDashboard = async (req, res) => {
    try {

        // USER STATISTICS
        const totalUsers = await User.countDocuments();

        const totalCandidates = await User.countDocuments({
            role: "candidate"
        });

        const totalRecruiters = await User.countDocuments({
            role: "recruiter"
        });

        const totalAdmins = await User.countDocuments({
            role: "admin"
        });


        // JOB STATISTICS
        const totalJobs = await Job.countDocuments();

        const activeJobs = await Job.countDocuments({
            status: "active"
        });

        const closedJobs = await Job.countDocuments({
            status: "closed"
        });


        // APPLICATION STATISTICS
        const totalApplications =
            await Application.countDocuments();

        const appliedApplications =
            await Application.countDocuments({
                status: "applied"
            });

        const shortlistedApplications =
            await Application.countDocuments({
                status: "shortlisted"
            });

        const interviewApplications =
            await Application.countDocuments({
                status: "interview"
            });

        const selectedApplications =
            await Application.countDocuments({
                status: "selected"
            });

        const rejectedApplications =
            await Application.countDocuments({
                status: "rejected"
            });


        res.status(200).json({
            success: true,

            users: {
                total: totalUsers,
                candidates: totalCandidates,
                recruiters: totalRecruiters,
                admins: totalAdmins
            },

            jobs: {
                total: totalJobs,
                active: activeJobs,
                closed: closedJobs
            },

            applications: {
                total: totalApplications,
                applied: appliedApplications,
                shortlisted: shortlistedApplications,
                interview: interviewApplications,
                selected: selectedApplications,
                rejected: rejectedApplications
            }
        });

    } catch (error) {
        console.error(
            "GET ADMIN DASHBOARD ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    getRecruiterDashboard,
    getCandidateDashboard,
    getAdminDashboard
};
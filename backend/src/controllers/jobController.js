const mongoose = require("mongoose");
const Job = require("../models/Job");

// ESCAPE REGEX SPECIAL CHARACTERS
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// CREATE JOB
const createJob = async (req, res) => {
    try {
        const {
            title,
            company,
            description,
            location,
            salary,
            jobType,
            experienceLevel,
            skills,
            deadline
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !company ||
            !description ||
            !location ||
            !deadline
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Title, company, description, location and deadline are required"
            });
        }

        // Validate text fields
        if (
            typeof title !== "string" ||
            title.trim().length === 0 ||
            typeof company !== "string" ||
            company.trim().length === 0 ||
            typeof description !== "string" ||
            description.trim().length === 0 ||
            typeof location !== "string" ||
            location.trim().length === 0
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Title, company, description and location cannot be empty"
            });
        }

        // Validate salary
        if (salary !== undefined) {
            if (
                typeof salary !== "object" ||
                salary === null ||
                !Number.isFinite(salary.min) ||
                !Number.isFinite(salary.max)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Salary min and max must be numbers"
                });
            }

            if (salary.min < 0 || salary.max < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Salary cannot be negative"
                });
            }

            if (salary.min > salary.max) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Minimum salary cannot be greater than maximum salary"
                });
            }
        }

        // Validate deadline
        const deadlineDate = new Date(deadline);

        if (isNaN(deadlineDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid deadline"
            });
        }

        if (deadlineDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Deadline must be a future date"
            });
        }

        // Validate job type
        const allowedJobTypes = [
            "full-time",
            "part-time",
            "internship",
            "contract",
            "freelance"
        ];

        if (
            jobType !== undefined &&
            !allowedJobTypes.includes(jobType)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid job type. Allowed values: full-time, part-time, internship, contract, freelance"
            });
        }

        // Validate experience level
        const allowedExperienceLevels = [
            "fresher",
            "junior",
            "mid",
            "senior"
        ];

        if (
            experienceLevel !== undefined &&
            !allowedExperienceLevels.includes(experienceLevel)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid experience level. Allowed values: fresher, junior, mid, senior"
            });
        }

        // Validate skills
        if (skills !== undefined) {
            if (
                !Array.isArray(skills) ||
                !skills.every(
                    (skill) =>
                        typeof skill === "string" &&
                        skill.trim().length > 0
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Skills must be an array of non-empty strings"
                });
            }
        }

        const job = await Job.create({
            title,
            company,
            description,
            location,
            salary,
            jobType,
            experienceLevel,
            skills,
            deadline,
            recruiter: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Job created successfully",
            job
        });

    } catch (error) {
        console.error("CREATE JOB ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET ALL ACTIVE JOBS
const getJobs = async (req, res) => {
    try {
        const {
            search,
            location,
            jobType,
            experienceLevel,
            minSalary,
            maxSalary,
            page = 1,
            limit = 10
        } = req.query;

        let filter = {
            status: "active"
        };

        if (search) {
            const escapedSearch = escapeRegex(search);

            filter.$or = [
                {
                    title: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                },
                {
                    company: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                },
                {
                    skills: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                }
            ];
        }

        if (location) {
            const escapedLocation = escapeRegex(location);

            filter.location = {
                $regex: escapedLocation,
                $options: "i"
            };
        }

        if (jobType) {
            const allowedJobTypes = [
                "full-time",
                "part-time",
                "internship",
                "contract",
                "freelance"
            ];

            if (!allowedJobTypes.includes(jobType)) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Invalid job type. Allowed values: full-time, part-time, internship, contract, freelance"
                });
            }

            filter.jobType = jobType;
        }

        if (experienceLevel) {
            const allowedExperienceLevels = [
                "fresher",
                "junior",
                "mid",
                "senior"
            ];

            if (!allowedExperienceLevels.includes(experienceLevel)) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Invalid experience level. Allowed values: fresher, junior, mid, senior"
                });
            }

            filter.experienceLevel = experienceLevel;
        }

        // Validate minimum salary filter
        if (minSalary !== undefined) {
            const minSalaryNumber = Number(minSalary);

            if (!Number.isFinite(minSalaryNumber) || minSalaryNumber < 0) {
                return res.status(400).json({
                    success: false,
                    message: "minSalary must be a valid non-negative number"
                });
            }

            filter["salary.max"] = {
                $gte: minSalaryNumber
            };
        }

        // Validate maximum salary filter
        if (maxSalary !== undefined) {
            const maxSalaryNumber = Number(maxSalary);

            if (!Number.isFinite(maxSalaryNumber) || maxSalaryNumber < 0) {
                return res.status(400).json({
                    success: false,
                    message: "maxSalary must be a valid non-negative number"
                });
            }

            filter["salary.min"] = {
                $lte: maxSalaryNumber
            };
        }

        if (
            minSalary !== undefined &&
            maxSalary !== undefined
        ) {
            const minSalaryNumber = Number(minSalary);
            const maxSalaryNumber = Number(maxSalary);

            if (minSalaryNumber > maxSalaryNumber) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Minimum salary cannot be greater than maximum salary"
                });
            }
        }

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer"
            });
        }

        if (
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Limit must be an integer between 1 and 50"
            });
        }

        const skip =
            (pageNumber - 1) * limitNumber;

        const totalJobs =
            await Job.countDocuments(filter);

        const jobs = await Job.find(filter)
            .populate(
                "recruiter",
                "name email"
            )
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNumber);

        res.status(200).json({
            success: true,
            count: jobs.length,
            totalJobs,
            page: pageNumber,
            limit: limitNumber,
            totalPages: Math.ceil(
                totalJobs / limitNumber
            ),
            jobs
        });

    } catch (error) {
        console.error("GET JOBS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET SINGLE JOB
const getJobById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(
            req.params.id
        ).populate(
            "recruiter",
            "name email"
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.status(200).json({
            success: true,
            job
        });

    } catch (error) {
        console.error(
            "GET JOB BY ID ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET MY JOBS
const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            recruiter: req.user.id
        }).sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: jobs.length,
            jobs
        });

    } catch (error) {
        console.error(
            "GET MY JOBS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// UPDATE MY JOB
const updateMyJob = async (req, res) => {
    try {

        // Validate job ID before querying MongoDB
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findOne({
            _id: req.params.id,
            recruiter: req.user.id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message:
                    "Job not found or you do not have permission"
            });
        }

        const {
            title,
            company,
            description,
            location,
            salary,
            jobType,
            experienceLevel,
            skills,
            deadline
        } = req.body;

        // Validate text fields
        if (title !== undefined) {
            if (
                typeof title !== "string" ||
                title.trim().length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty"
                });
            }

            job.title = title;
        }

        if (company !== undefined) {
            if (
                typeof company !== "string" ||
                company.trim().length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Company cannot be empty"
                });
            }

            job.company = company;
        }

        if (description !== undefined) {
            if (
                typeof description !== "string" ||
                description.trim().length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Description cannot be empty"
                });
            }

            job.description = description;
        }

        if (location !== undefined) {
            if (
                typeof location !== "string" ||
                location.trim().length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Location cannot be empty"
                });
            }

            job.location = location;
        }

        // Validate salary
        if (salary !== undefined) {
            if (
                typeof salary !== "object" ||
                salary === null ||
                !Number.isFinite(salary.min) ||
                !Number.isFinite(salary.max)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Salary min and max must be numbers"
                });
            }

            if (salary.min < 0 || salary.max < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Salary cannot be negative"
                });
            }

            if (salary.min > salary.max) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Minimum salary cannot be greater than maximum salary"
                });
            }

            job.salary = salary;
        }

        // Validate job type
        const allowedJobTypes = [
            "full-time",
            "part-time",
            "internship",
            "contract",
            "freelance"
        ];

        if (
            jobType !== undefined &&
            !allowedJobTypes.includes(jobType)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid job type. Allowed values: full-time, part-time, internship, contract, freelance"
            });
        }

        // Validate experience level
        const allowedExperienceLevels = [
            "fresher",
            "junior",
            "mid",
            "senior"
        ];

        if (
            experienceLevel !== undefined &&
            !allowedExperienceLevels.includes(experienceLevel)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid experience level. Allowed values: fresher, junior, mid, senior"
            });
        }

        // Validate skills
        if (skills !== undefined) {
            if (
                !Array.isArray(skills) ||
                !skills.every(
                    (skill) =>
                        typeof skill === "string" &&
                        skill.trim().length > 0
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Skills must be an array of non-empty strings"
                });
            }

            job.skills = skills;
        }

        if (jobType !== undefined) {
            job.jobType = jobType;
        }

        if (experienceLevel !== undefined) {
            job.experienceLevel = experienceLevel;
        }

        // Validate deadline
        if (deadline !== undefined) {
            const deadlineDate = new Date(deadline);

            if (isNaN(deadlineDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid deadline"
                });
            }

            if (deadlineDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Deadline must be a future date"
                });
            }

            job.deadline = deadline;
        }

        const updatedJob = await job.save();

        res.status(200).json({
            success: true,
            message: "Job updated successfully",
            job: updatedJob
        });

    } catch (error) {
        console.error(
            "UPDATE JOB ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// CLOSE MY JOB
const closeMyJob = async (req, res) => {
    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findOne({
            _id: req.params.id,
            recruiter: req.user.id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message:
                    "Job not found or you do not have permission"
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
        console.error(
            "CLOSE MY JOB ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    createJob,
    getJobs,
    getJobById,
    getMyJobs,
    updateMyJob,
    closeMyJob
};
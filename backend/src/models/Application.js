const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        coverLetter: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },

        resume: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "applied",
                "shortlisted",
                "interview",
                "selected",
                "rejected"
            ],
            default: "applied"
        }
    },
    {
        timestamps: true
    }
);

// Prevent a candidate from applying to the same job twice
applicationSchema.index(
    { job: 1, candidate: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Application",
    applicationSchema
);
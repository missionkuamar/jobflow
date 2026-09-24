const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        company: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        salary: {
            min: {
                type: Number,
                default: 0
            },

            max: {
                type: Number,
                default: 0
            }
        },

        jobType: {
            type: String,
            enum: [
                "full-time",
                "part-time",
                "internship",
                "contract",
                "freelance"
            ],
            default: "full-time"
        },

        experienceLevel: {
            type: String,
            enum: [
                "fresher",
                "junior",
                "mid",
                "senior"
            ],
            default: "fresher"
        },

        skills: {
            type: [String],
            default: []
        },

        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        deadline: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["active", "closed"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Job", jobSchema);
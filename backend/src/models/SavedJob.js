const mongoose = require("mongoose");

const savedJobSchema = new mongoose.Schema(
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
        }
    },
    {
        timestamps: true
    }
);

// Prevent the same candidate from saving the same job twice
savedJobSchema.index(
    { job: 1, candidate: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "SavedJob",
    savedJobSchema
);
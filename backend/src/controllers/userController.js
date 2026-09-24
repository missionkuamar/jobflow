const User = require("../models/User");

// ===============================
// GET MY PROFILE
// ===============================
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("GET PROFILE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// UPDATE MY PROFILE
// ===============================
const updateMyProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            location,
            headline,
            bio,
            skills,
            linkedin,
            github,
            portfolio
        } = req.body;

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update name
        if (name !== undefined) {
            user.name = name;
        }

        // Update profile fields
        if (phone !== undefined) {
            user.profile.phone = phone;
        }

        if (location !== undefined) {
            user.profile.location = location;
        }

        if (headline !== undefined) {
            user.profile.headline = headline;
        }

        if (bio !== undefined) {
            user.profile.bio = bio;
        }

        if (skills !== undefined) {
            user.profile.skills = skills;
        }

        if (linkedin !== undefined) {
            user.profile.linkedin = linkedin;
        }

        if (github !== undefined) {
            user.profile.github = github;
        }

        if (portfolio !== undefined) {
            user.profile.portfolio = portfolio;
        }

        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("UPDATE PROFILE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    getMyProfile,
    updateMyProfile
};
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    register,
    login
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

// Protected route
router.get("/me", protect, (req, res) => {
    res.json({
        success: true,
        message: "You are authorized",
        user: req.user
    });
});

module.exports = router;
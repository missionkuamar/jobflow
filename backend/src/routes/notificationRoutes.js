const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require("../controllers/notificationController");

const router = express.Router();

// Get my notifications
router.get(
    "/my",
    protect,
    getMyNotifications
);

// Mark one notification as read
router.put(
    "/:id/read",
    protect,
    markNotificationAsRead
);

// Mark all notifications as read
router.put(
    "/read-all",
    protect,
    markAllNotificationsAsRead
);

module.exports = router;
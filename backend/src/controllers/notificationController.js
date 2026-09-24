const mongoose = require("mongoose");
const Notification = require("../models/Notification");

// ===============================
// GET MY NOTIFICATIONS
// ===============================

const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user.id
        })
            .populate("application", "status")
            .populate("job", "title company")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("GET NOTIFICATIONS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// MARK NOTIFICATION AS READ
// ===============================

const markNotificationAsRead = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        const notification =
            await Notification.findOneAndUpdate(
                {
                    _id: req.params.id,
                    recipient: req.user.id
                },
                {
                    isRead: true
                },
                {
                    returnDocument: "after"
                }
            );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error(
            "MARK NOTIFICATION READ ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// ===============================
// MARK ALL NOTIFICATIONS AS READ
// ===============================

const markAllNotificationsAsRead = async (req, res) => {
    try {
        const result =
            await Notification.updateMany(
                {
                    recipient: req.user.id,
                    isRead: false
                },
                {
                    isRead: true
                }
            );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.error(
            "MARK ALL NOTIFICATIONS READ ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
};
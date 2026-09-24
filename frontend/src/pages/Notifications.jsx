import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./Notifications.css";

const API_URL = import.meta.env.VITE_API_URL;

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const token = localStorage.getItem("jobflowToken");

    const showToast = (message, type = "success") => {
        setToast({
            message,
            type
        });
    };

    const fetchNotifications = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${API_URL}/api/notifications/my`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotifications(
                response.data.notifications || []
            );
        } catch (error) {
            console.error(
                "FETCH NOTIFICATIONS ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to load notifications.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, [API_URL]);

    const markAsRead = async (notificationId) => {
        try {
            const response = await axios.put(
                `${API_URL}/api/notifications/${notificationId}/read`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotifications(
                (currentNotifications) =>
                    currentNotifications.map(
                        (notification) =>
                            notification._id ===
                            notificationId
                                ? {
                                      ...notification,
                                      isRead: true
                                  }
                                : notification
                    )
            );

            showToast(
                response.data.message ||
                    "Notification marked as read.",
                "success"
            );
        } catch (error) {
            console.error(
                "MARK NOTIFICATION READ ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to mark notification as read.",
                "error"
            );
        }
    };

    const markAllAsRead = async () => {
        try {
            const response = await axios.put(
                `${API_URL}/api/notifications/read-all`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotifications(
                (currentNotifications) =>
                    currentNotifications.map(
                        (notification) => ({
                            ...notification,
                            isRead: true
                        })
                    )
            );

            showToast(
                response.data.message ||
                    "All notifications marked as read.",
                "success"
            );
        } catch (error) {
            console.error(
                "MARK ALL NOTIFICATIONS READ ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to mark all notifications as read.",
                "error"
            );
        }
    };

    if (loading) {
        return (
            <main className="notifications-page">
                <div className="notifications-container">
                    <div className="notifications-loading">
                        <p>Loading notifications...</p>
                    </div>
                </div>

                <Toast
                    message={toast.message}
                    type={toast.type}
                />
            </main>
        );
    }

    const hasUnreadNotifications =
        notifications.some(
            (notification) => !notification.isRead
        );

    return (
        <main className="notifications-page">
            <div className="notifications-container">

                <div className="notifications-header">
                    <div>
                        <p className="notifications-label">
                            CANDIDATE
                        </p>

                        <h1>Notifications</h1>

                        <p>
                            Stay updated on your
                            applications and job activity.
                        </p>
                    </div>

                    {hasUnreadNotifications && (
                        <button
                            className="mark-all-btn"
                            onClick={markAllAsRead}
                        >
                            Mark All as Read
                        </button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="no-notifications">
                        <div className="notification-icon">
                            🔔
                        </div>

                        <h2>No notifications yet</h2>

                        <p>
                            You'll see updates about your
                            applications here.
                        </p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {notifications.map(
                            (notification) => (
                                <div
                                    key={
                                        notification._id
                                    }
                                    className={`notification-card ${
                                        notification.isRead
                                            ? "read"
                                            : "unread"
                                    }`}
                                >
                                    <div className="notification-card-header">
                                        <div>
                                            <h2>
                                                {
                                                    notification.title
                                                }
                                            </h2>

                                            {!notification.isRead && (
                                                <span className="unread-badge">
                                                    New
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <p className="notification-message">
                                        {
                                            notification.message
                                        }
                                    </p>

                                    {notification.job && (
                                        <div className="notification-job">
                                            <span>
                                                Job
                                            </span>

                                            <strong>
                                                {
                                                    notification
                                                        .job
                                                        .title
                                                }
                                            </strong>
                                        </div>
                                    )}

                                    <div className="notification-footer">
                                        <small>
                                            {new Date(
                                                notification.createdAt
                                            ).toLocaleString(
                                                "en-IN"
                                            )}
                                        </small>

                                        {!notification.isRead && (
                                            <button
                                                className="mark-read-btn"
                                                onClick={() =>
                                                    markAsRead(
                                                        notification._id
                                                    )
                                                }
                                            >
                                                Mark as Read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>

            <Toast
                message={toast.message}
                type={toast.type}
            />
        </main>
    );
}

export default Notifications;
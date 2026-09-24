import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./AdminDashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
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

    useEffect(() => {
        const fetchDashboard = async () => {
            if (!token) {
                showToast(
                    "Please login as an admin.",
                    "error"
                );

                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/dashboard/admin`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setDashboard(response.data);

            } catch (error) {
                console.error(
                    "ADMIN DASHBOARD ERROR:",
                    error
                );

                showToast(
                    error.response?.data?.message ||
                        "Failed to load admin dashboard.",
                    "error"
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [token, API_URL]);

    if (loading) {
        return (
            <main className="admin-dashboard-page">
                <div className="admin-dashboard-container">
                    <div className="admin-dashboard-loading">
                        <div className="admin-loading-spinner"></div>

                        <p>
                            Loading admin dashboard...
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    if (!dashboard) {
        return (
            <main className="admin-dashboard-page">
                <div className="admin-dashboard-container">
                    <div className="admin-dashboard-empty">
                        <h2>
                            Dashboard unavailable
                        </h2>

                        <p>
                            Unable to load dashboard
                            information.
                        </p>
                    </div>
                </div>

                <Toast
                    message={toast.message}
                    type={toast.type}
                />
            </main>
        );
    }

    return (
        <main className="admin-dashboard-page">
            <div className="admin-dashboard-container">

                {/* HEADER */}

                <div className="admin-dashboard-header">
                    <div>
                        <p className="admin-dashboard-label">
                            ADMIN PORTAL
                        </p>

                        <h1>
                            Dashboard
                        </h1>

                        <p className="admin-dashboard-subtitle">
                            Monitor users, jobs and application
                            activity across JobFlow.
                        </p>
                    </div>
                </div>

                {/* USERS */}

                <section className="admin-dashboard-section">

                    <div className="admin-section-heading">
                        <div>
                            <h2>
                                Users Overview
                            </h2>

                            <p>
                                Platform users by account role.
                            </p>
                        </div>
                    </div>

                    <div className="admin-stats-grid admin-users-grid">

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Total Users
                            </span>

                            <strong>
                                {dashboard.users.total}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Candidates
                            </span>

                            <strong>
                                {dashboard.users.candidates}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Recruiters
                            </span>

                            <strong>
                                {dashboard.users.recruiters}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Admins
                            </span>

                            <strong>
                                {dashboard.users.admins}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* JOBS */}

                <section className="admin-dashboard-section">

                    <div className="admin-section-heading">
                        <div>
                            <h2>
                                Jobs Overview
                            </h2>

                            <p>
                                Current job listing activity.
                            </p>
                        </div>
                    </div>

                    <div className="admin-stats-grid admin-jobs-grid">

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Total Jobs
                            </span>

                            <strong>
                                {dashboard.jobs.total}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Active Jobs
                            </span>

                            <strong>
                                {dashboard.jobs.active}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Closed Jobs
                            </span>

                            <strong>
                                {dashboard.jobs.closed}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* APPLICATIONS */}

                <section className="admin-dashboard-section">

                    <div className="admin-section-heading">
                        <div>
                            <h2>
                                Applications Overview
                            </h2>

                            <p>
                                Candidate application status
                                across the platform.
                            </p>
                        </div>
                    </div>

                    <div className="admin-stats-grid admin-applications-grid">

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Total Applications
                            </span>

                            <strong>
                                {dashboard.applications.total}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Applied
                            </span>

                            <strong>
                                {dashboard.applications.applied}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Shortlisted
                            </span>

                            <strong>
                                {dashboard.applications.shortlisted}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Interview
                            </span>

                            <strong>
                                {dashboard.applications.interview}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Selected
                            </span>

                            <strong>
                                {dashboard.applications.selected}
                            </strong>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-label">
                                Rejected
                            </span>

                            <strong>
                                {dashboard.applications.rejected}
                            </strong>
                        </div>

                    </div>
                </section>

            </div>

            <Toast
                message={toast.message}
                type={toast.type}
            />
        </main>
    );
}

export default AdminDashboard;
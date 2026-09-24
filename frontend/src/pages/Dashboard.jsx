import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Dashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(
        localStorage.getItem("jobflowUser") || "null"
    );

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = localStorage.getItem("jobflowToken");

            if (!token || !user) {
                setError("You are not logged in.");
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/dashboard/candidate`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setDashboard(response.data);
            } catch (error) {
                console.error(
                    "FETCH CANDIDATE DASHBOARD ERROR:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                        "Failed to load dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [API_URL]);

    if (loading) {
        return (
            <main className="dashboard-page">
                <div className="dashboard-container">
                    <p className="dashboard-loading">
                        Loading dashboard...
                    </p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="dashboard-page">
                <div className="dashboard-container">
                    <div className="dashboard-error">
                        {error}
                    </div>
                </div>
            </main>
        );
    }

    const applications = dashboard?.applications || {};
    const savedJobs = dashboard?.savedJobs || {};

    return (
        <main className="dashboard-page">
            <div className="dashboard-container">

                {/* HEADER */}

                <div className="dashboard-header">
                    <div>
                        <p className="dashboard-label">
                            CANDIDATE DASHBOARD
                        </p>

                        <h1>
                            Welcome to JobFlow
                        </h1>

                        <p>
                            Track your applications and manage
                            your job search from one place.
                        </p>
                    </div>
                </div>

                {/* APPLICATION OVERVIEW */}

                <section className="dashboard-section">

                    <div className="dashboard-section-header">
                        <div>
                            <h2>
                                Application Overview
                            </h2>

                            <p>
                                Keep track of your current
                                application progress.
                            </p>
                        </div>
                    </div>

                    <div className="stats-grid">

                        <div className="stat-card stat-total">
                            <span>
                                Total Applications
                            </span>

                            <strong>
                                {applications.total || 0}
                            </strong>
                        </div>

                        <div className="stat-card stat-applied">
                            <span>
                                Applied
                            </span>

                            <strong>
                                {applications.applied || 0}
                            </strong>
                        </div>

                        <div className="stat-card stat-shortlisted">
                            <span>
                                Shortlisted
                            </span>

                            <strong>
                                {applications.shortlisted || 0}
                            </strong>
                        </div>

                        <div className="stat-card stat-interview">
                            <span>
                                Interview
                            </span>

                            <strong>
                                {applications.interview || 0}
                            </strong>
                        </div>

                        <div className="stat-card stat-selected">
                            <span>
                                Selected
                            </span>

                            <strong>
                                {applications.selected || 0}
                            </strong>
                        </div>

                        <div className="stat-card stat-rejected">
                            <span>
                                Rejected
                            </span>

                            <strong>
                                {applications.rejected || 0}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* SAVED JOBS */}

                <section className="dashboard-section">

                    <div className="dashboard-section-header">
                        <div>
                            <h2>
                                Saved Jobs
                            </h2>

                            <p>
                                Jobs you saved for later.
                            </p>
                        </div>

                        <Link
                            to="/saved-jobs"
                            className="dashboard-view-link"
                        >
                            View Saved Jobs →
                        </Link>
                    </div>

                    <div className="saved-job-dashboard-card">

                        <div>
                            <span>
                                Saved Jobs
                            </span>

                            <strong>
                                {savedJobs.total || 0}
                            </strong>
                        </div>

                        <Link
                            to="/jobs"
                            className="dashboard-secondary-btn"
                        >
                            Explore Jobs
                        </Link>

                    </div>
                </section>

                {/* QUICK ACTIONS */}

                <section className="dashboard-section">

                    <div className="dashboard-section-header">
                        <div>
                            <h2>
                                Quick Actions
                            </h2>

                            <p>
                                Continue your job search.
                            </p>
                        </div>
                    </div>

                    <div className="dashboard-action-grid">

                        <Link
                            to="/jobs"
                            className="dashboard-action-card"
                        >
                            <div className="dashboard-action-icon">
                                🔎
                            </div>

                            <h3>
                                Explore Jobs
                            </h3>

                            <p>
                                Find new opportunities that
                                match your skills.
                            </p>

                            <span>
                                Browse Jobs →
                            </span>
                        </Link>

                        <Link
                            to="/applications"
                            className="dashboard-action-card"
                        >
                            <div className="dashboard-action-icon">
                                📄
                            </div>

                            <h3>
                                My Applications
                            </h3>

                            <p>
                                Review your submitted job
                                applications.
                            </p>

                            <span>
                                View Applications →
                            </span>
                        </Link>

                        <Link
                            to="/saved-jobs"
                            className="dashboard-action-card"
                        >
                            <div className="dashboard-action-icon">
                                ⭐
                            </div>

                            <h3>
                                Saved Jobs
                            </h3>

                            <p>
                                Revisit jobs you saved for
                                future applications.
                            </p>

                            <span>
                                View Saved Jobs →
                            </span>
                        </Link>

                    </div>
                </section>

            </div>
        </main>
    );
}

export default Dashboard;
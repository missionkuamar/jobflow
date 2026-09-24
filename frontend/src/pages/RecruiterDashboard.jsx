import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./RecruiterDashboard.css";

function RecruiterDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const token = localStorage.getItem("jobflowToken");
    const API_URL = import.meta.env.VITE_API_URL;

    const showToast = (message, type = "success") => {
        setToast({
            message,
            type
        });
    };

    const fetchDashboard = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${API_URL}/api/dashboard/recruiter`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setDashboard(response.data);
        } catch (error) {
            console.error(
                "FETCH RECRUITER DASHBOARD ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to load recruiter dashboard.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, [token, API_URL]);

    if (loading) {
        return (
            <main className="recruiter-dashboard-page">
                <div className="recruiter-dashboard-loading">
                    <p>Loading dashboard...</p>
                </div>

                <Toast
                    message={toast.message}
                    type={toast.type}
                />
            </main>
        );
    }

    if (!dashboard) {
        return (
            <main className="recruiter-dashboard-page">
                <div className="recruiter-dashboard-error">
                    Unable to load dashboard.
                </div>

                <Toast
                    message={toast.message}
                    type={toast.type}
                />
            </main>
        );
    }

    return (
        <main className="recruiter-dashboard-page">
            <div className="recruiter-dashboard-container">

                <div className="recruiter-dashboard-header">
                    <div>
                        <p className="recruiter-dashboard-label">
                            RECRUITER PORTAL
                        </p>

                        <h1>Recruiter Dashboard</h1>

                        <p>
                            Track your jobs and application
                            activity.
                        </p>
                    </div>
                </div>

                {/* Jobs Overview */}

                <section className="dashboard-section">
                    <div className="dashboard-section-header">
                        <h2>Jobs Overview</h2>
                        <span>
                            Your job posting activity
                        </span>
                    </div>

                    <div className="dashboard-stats-grid">

                        <div className="dashboard-stat-card dashboard-job-total">
                            <span className="dashboard-stat-label">
                                Total Jobs
                            </span>

                            <strong className="dashboard-stat-number">
                                {dashboard.jobs.total}
                            </strong>
                        </div>

                        <div className="dashboard-stat-card dashboard-job-active">
                            <span className="dashboard-stat-label">
                                Active Jobs
                            </span>

                            <strong className="dashboard-stat-number">
                                {dashboard.jobs.active}
                            </strong>
                        </div>

                        <div className="dashboard-stat-card dashboard-job-closed">
                            <span className="dashboard-stat-label">
                                Closed Jobs
                            </span>

                            <strong className="dashboard-stat-number">
                                {dashboard.jobs.closed}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* Applications Overview */}

                <section className="dashboard-section">
                    <div className="dashboard-section-header">
                        <h2>Applications Overview</h2>
                        <span>
                            Candidate application activity
                        </span>
                    </div>

                    <div className="dashboard-application-grid">

                        <div className="dashboard-application-card dashboard-application-total">
                            <span className="dashboard-stat-label">
                                Total Applications
                            </span>

                            <strong className="dashboard-application-number">
                                {dashboard.applications.total}
                            </strong>
                        </div>

                        <div className="dashboard-application-card dashboard-applied">
                            <span className="dashboard-stat-label">
                                Applied
                            </span>

                            <strong className="dashboard-application-number">
                                {dashboard.applications.applied}
                            </strong>
                        </div>

                        <div className="dashboard-application-card dashboard-shortlisted">
                            <span className="dashboard-stat-label">
                                Shortlisted
                            </span>

                            <strong className="dashboard-application-number">
                                {dashboard.applications.shortlisted}
                            </strong>
                        </div>

                        <div className="dashboard-application-card dashboard-interview">
                            <span className="dashboard-stat-label">
                                Interview
                            </span>

                            <strong className="dashboard-application-number">
                                {dashboard.applications.interview}
                            </strong>
                        </div>

                        <div className="dashboard-application-card dashboard-selected">
                            <span className="dashboard-stat-label">
                                Selected
                            </span>

                            <strong className="dashboard-application-number">
                                {dashboard.applications.selected}
                            </strong>
                        </div>

                        <div className="dashboard-application-card dashboard-rejected">
                            <span className="dashboard-stat-label">
                                Rejected
                            </span>

                            <strong className="dashboard-application-number">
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

export default RecruiterDashboard;
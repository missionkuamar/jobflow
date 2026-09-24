import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./MyApplications.css";

const API_URL = import.meta.env.VITE_API_URL;

function MyApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const showToast = (message, type = "success") => {
        setToast({
            message,
            type
        });
    };

    useEffect(() => {
        const fetchApplications = async () => {
            const token = localStorage.getItem("jobflowToken");

            if (!token) {
                showToast(
                    "Please login to view your applications.",
                    "error"
                );

                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/applications/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setApplications(
                    response.data.applications || []
                );
            } catch (error) {
                console.error(
                    "FETCH MY APPLICATIONS ERROR:",
                    error
                );

                showToast(
                    error.response?.data?.message ||
                        "Failed to load applications.",
                    "error"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, [API_URL]);

    if (loading) {
        return (
            <main className="applications-page">
                <div className="applications-container">
                    <p>Loading applications...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="applications-page">
            <div className="applications-container">

                <div className="applications-header">
                    <p className="applications-label">
                        CANDIDATE
                    </p>

                    <h1>My Applications</h1>

                    <p>
                        Track the jobs you have applied for.
                    </p>
                </div>

                {applications.length === 0 ? (
                    <div className="no-applications">
                        <h2>No applications yet</h2>

                        <p>
                            Your submitted applications will
                            appear here.
                        </p>
                    </div>
                ) : (
                    <div className="applications-list">

                        {applications.map((application) => (
                            <div
                                className="application-card"
                                key={application._id}
                            >

                                <div className="application-card-header">

                                    <div>
                                        <h2>
                                            {application.job?.title ||
                                                "Job unavailable"}
                                        </h2>

                                        <p className="application-company">
                                            {application.job?.company ||
                                                "Company unavailable"}
                                        </p>
                                    </div>

                                    <span
                                        className={`application-status status-${application.status}`}
                                    >
                                        {application.status}
                                    </span>

                                </div>

                                <div className="application-info">

                                    <div>
                                        <span>Location</span>

                                        <strong>
                                            {application.job?.location ||
                                                "N/A"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Applied On</span>

                                        <strong>
                                            {new Date(
                                                application.createdAt
                                            ).toLocaleDateString(
                                                "en-IN"
                                            )}
                                        </strong>
                                    </div>

                                </div>

                                {application.coverLetter && (
                                    <div className="application-cover">
                                        <h3>Cover Letter</h3>

                                        <p>
                                            {application.coverLetter}
                                        </p>
                                    </div>
                                )}

                                {application.resume && (
                                    <div className="application-resume">
                                        <a
                                            href={application.resume}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View Resume
                                        </a>
                                    </div>
                                )}

                            </div>
                        ))}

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

export default MyApplications;
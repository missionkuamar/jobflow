import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./RecruiterApplications.css";

const API_URL = import.meta.env.VITE_API_URL;

function RecruiterApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updatingId, setUpdatingId] = useState(null);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const [selectedStatus, setSelectedStatus] = useState("all");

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
                setError("Please login as a recruiter.");
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/applications/recruiter`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setApplications(response.data.applications);
            } catch (error) {
                console.error(
                    "FETCH RECRUITER APPLICATIONS ERROR:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load applications."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, [API_URL]);

    const handleStatusChange = async (
        applicationId,
        newStatus
    ) => {
        const token = localStorage.getItem("jobflowToken");

        setUpdatingId(applicationId);

        setToast({
            message: "",
            type: "success"
        });

        try {
            const response = await axios.put(
                `${API_URL}/api/applications/${applicationId}/status`,
                {
                    status: newStatus
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setApplications((currentApplications) =>
                currentApplications.map((application) =>
                    application._id === applicationId
                        ? {
                            ...application,
                            status:
                                response.data.application.status
                        }
                        : application
                )
            );

            showToast(
                response.data.message ||
                "Application status updated successfully.",
                "success"
            );
        } catch (error) {
            console.error(
                "UPDATE APPLICATION STATUS ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                "Failed to update application status.",
                "error"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredApplications =
        selectedStatus === "all"
            ? applications
            : applications.filter(
                (application) =>
                    application.status === selectedStatus
            );

    if (loading) {
        return (
            <main className="recruiter-applications-page">
                <div className="recruiter-applications-container">
                    <p>Loading applications...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="recruiter-applications-page">
                <div className="recruiter-applications-container">
                    <div className="recruiter-applications-error">
                        {error}
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="recruiter-applications-page">
            <div className="recruiter-applications-container">

                <div className="recruiter-applications-header">
                    <p className="recruiter-applications-label">
                        RECRUITER
                    </p>

                    <h1>Applications</h1>

                    <p>
                        Review and manage candidates who applied
                        to your jobs.
                    </p>
                </div>

                {/* STATUS FILTER */}

                <div className="application-filter">
                    <div className="application-filter-header">
                        <span>Filter Applications</span>

                        <strong>
                            {filteredApplications.length}{" "}
                            {filteredApplications.length === 1
                                ? "application"
                                : "applications"}
                        </strong>
                    </div>

                    <div className="application-filter-buttons">

                        <button
                            type="button"
                            className={
                                selectedStatus === "all"
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                setSelectedStatus("all")
                            }
                        >
                            All
                        </button>

                        <button
                            type="button"
                            className={
                                selectedStatus === "applied"
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                setSelectedStatus("applied")
                            }
                        >
                            Applied
                        </button>

                        <button
                            type="button"
                            className={
                                selectedStatus === "shortlisted"
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                setSelectedStatus("shortlisted")
                            }
                        >
                            Shortlisted
                        </button>

                        <button
                            type="button"
                            className={
                                selectedStatus === "interview"
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                setSelectedStatus("interview")
                            }
                        >
                            Interview
                        </button>

                        <button
                            type="button"
                            className={
                                selectedStatus === "selected"
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                setSelectedStatus("selected")
                            }
                        >
                            Selected
                        </button>

                        <button
                            type="button"
                            className={
                                selectedStatus === "rejected"
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                setSelectedStatus("rejected")
                            }
                        >
                            Rejected
                        </button>

                    </div>
                </div>

                {filteredApplications.length === 0 ? (
                    <div className="no-recruiter-applications">
                        <h2>No applications found</h2>

                        <p>
                            There are no applications with the
                            selected status.
                        </p>
                    </div>
                ) : (
                    <div className="recruiter-applications-list">

                        {filteredApplications.map(
                            (application) => (
                                <div
                                    className="recruiter-application-card"
                                    key={application._id}
                                >

                                    <div className="recruiter-application-header">

                                        <div>
                                            <h2>
                                                {application.job
                                                    ?.title ||
                                                    "Job unavailable"}
                                            </h2>

                                            <p>
                                                {application.job
                                                    ?.company ||
                                                    "Company unavailable"}
                                            </p>
                                        </div>

                                        <span
                                            className={`recruiter-application-status status-${application.status}`}
                                        >
                                            {application.status}
                                        </span>

                                    </div>

                                    <div className="candidate-section">

                                        <h3>Candidate</h3>

                                        <p className="candidate-name">
                                            {application.candidate
                                                ?.name ||
                                                "Unknown candidate"}
                                        </p>

                                        <p className="candidate-email">
                                            {application.candidate
                                                ?.email ||
                                                "No email"}
                                        </p>

                                    </div>

                                    <div className="recruiter-application-info">

                                        <div>
                                            <span>Location</span>

                                            <strong>
                                                {application
                                                    .candidate
                                                    ?.profile
                                                    ?.location ||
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
                                        <div className="candidate-cover-letter">

                                            <h3>Cover Letter</h3>

                                            <p>
                                                {
                                                    application.coverLetter
                                                }
                                            </p>

                                        </div>
                                    )}

                                    {application.resume && (
                                        <div className="candidate-resume">

                                            <a
                                                href={
                                                    application.resume
                                                }
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                View Resume
                                            </a>

                                        </div>
                                    )}

                                    <div className="status-control">

                                        <label
                                            htmlFor={`status-${application._id}`}
                                        >
                                            Update Status
                                        </label>

                                        <select
                                            id={`status-${application._id}`}
                                            value={
                                                application.status
                                            }
                                            disabled={
                                                updatingId ===
                                                application._id
                                            }
                                            onChange={(event) =>
                                                handleStatusChange(
                                                    application._id,
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="applied">
                                                Applied
                                            </option>

                                            <option value="shortlisted">
                                                Shortlisted
                                            </option>

                                            <option value="interview">
                                                Interview
                                            </option>

                                            <option value="selected">
                                                Selected
                                            </option>

                                            <option value="rejected">
                                                Rejected
                                            </option>
                                        </select>

                                        {updatingId ===
                                            application._id && (
                                                <span className="status-updating">
                                                    Updating...
                                                </span>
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

export default RecruiterApplications;
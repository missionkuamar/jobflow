import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./AdminApplications.css";

function AdminApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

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

    // =========================
    // FETCH APPLICATIONS
    // =========================

    useEffect(() => {
        const fetchApplications = async () => {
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
                    `${API_URL}/api/admin/applications`,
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
                    "ADMIN APPLICATIONS ERROR:",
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
    }, [token, API_URL]);

    // =========================
    // FILTER APPLICATIONS
    // =========================

    const filteredApplications = useMemo(() => {
        return applications.filter((application) => {
            const searchValue =
                search.trim().toLowerCase();

            const candidateName =
                application.candidate?.name || "";

            const candidateEmail =
                application.candidate?.email || "";

            const jobTitle =
                application.job?.title || "";

            const company =
                application.job?.company || "";

            const matchesSearch =
                !searchValue ||
                candidateName
                    .toLowerCase()
                    .includes(searchValue) ||
                candidateEmail
                    .toLowerCase()
                    .includes(searchValue) ||
                jobTitle
                    .toLowerCase()
                    .includes(searchValue) ||
                company
                    .toLowerCase()
                    .includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                application.status === statusFilter;

            return (
                matchesSearch &&
                matchesStatus
            );
        });
    }, [
        applications,
        search,
        statusFilter
    ]);

    // =========================
    // FORMAT STATUS
    // =========================

    const formatStatus = (status) => {
        if (!status) {
            return "Unknown";
        }

        return (
            status.charAt(0).toUpperCase() +
            status.slice(1)
        );
    };

    // =========================
    // FORMAT DATE
    // =========================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        return new Date(date).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    // =========================
    // GET INITIAL
    // =========================

    const getInitial = (name) => {
        return (
            name?.charAt(0)?.toUpperCase() ||
            "?"
        );
    };

    // =========================
    // STATUS CLASS
    // =========================

    const getStatusClass = (status) => {
        switch (status) {
            case "applied":
                return "applied";

            case "shortlisted":
                return "shortlisted";

            case "interview":
                return "interview";

            case "selected":
                return "selected";

            case "rejected":
                return "rejected";

            default:
                return "";
        }
    };

    // =========================
    // VIEW RESUME
    // =========================

    const handleViewResume = (resume) => {
        if (!resume) {
            showToast(
                "No resume was uploaded for this application.",
                "warning"
            );

            return;
        }

        window.open(
            resume,
            "_blank",
            "noopener,noreferrer"
        );
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <main className="admin-applications-page">
                <div className="admin-applications-container">
                    <div className="admin-applications-loading">
                        <div className="admin-applications-spinner"></div>

                        <p>
                            Loading applications...
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    // =========================
    // UI
    // =========================

    return (
        <main className="admin-applications-page">
            <div className="admin-applications-container">

                {/* HEADER */}

                <div className="admin-applications-header">
                    <div>
                        <p className="admin-applications-label">
                            ADMIN PORTAL
                        </p>

                        <h1>
                            Application Management
                        </h1>

                        <p className="admin-applications-subtitle">
                            Monitor candidate applications
                            across all JobFlow jobs.
                        </p>
                    </div>

                    <div className="admin-application-count">
                        <strong>
                            {applications.length}
                        </strong>

                        <span>
                            Total Applications
                        </span>
                    </div>
                </div>

                {/* FILTERS */}

                <div className="admin-applications-toolbar">

                    <div className="admin-application-search">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search candidate, email, job or company..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    <select
                        className="admin-application-status-filter"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(
                                event.target.value
                            )
                        }
                    >
                        <option value="all">
                            All Status
                        </option>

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

                </div>

                {/* RESULTS */}

                <div className="admin-applications-results">
                    Showing{" "}
                    <strong>
                        {filteredApplications.length}
                    </strong>{" "}
                    of{" "}
                    <strong>
                        {applications.length}
                    </strong>{" "}
                    applications
                </div>

                {/* APPLICATION LIST */}

                {filteredApplications.length === 0 ? (
                    <div className="admin-applications-empty">
                        <div>📄</div>

                        <h2>
                            No applications found
                        </h2>

                        <p>
                            Try changing your search or
                            status filter.
                        </p>
                    </div>
                ) : (
                    <div className="admin-applications-list">

                        {filteredApplications.map(
                            (application) => {

                                const candidate =
                                    application.candidate;

                                const job =
                                    application.job;

                                return (
                                    <div
                                        className="admin-application-card"
                                        key={
                                            application._id
                                        }
                                    >

                                        {/* TOP */}

                                        <div className="admin-application-top">

                                            <div className="admin-candidate-section">

                                                <div className="admin-candidate-avatar">
                                                    {getInitial(
                                                        candidate?.name
                                                    )}
                                                </div>

                                                <div>
                                                    <h2>
                                                        {
                                                            candidate?.name ||
                                                            "Unknown Candidate"
                                                        }
                                                    </h2>

                                                    <p>
                                                        {
                                                            candidate?.email ||
                                                            "No email"
                                                        }
                                                    </p>
                                                </div>

                                            </div>

                                            <span
                                                className={`admin-application-status ${getStatusClass(
                                                    application.status
                                                )}`}
                                            >
                                                {
                                                    formatStatus(
                                                        application.status
                                                    )
                                                }
                                            </span>

                                        </div>

                                        {/* JOB */}

                                        <div className="admin-application-job">

                                            <div>
                                                <span>
                                                    Applied For
                                                </span>

                                                <strong>
                                                    {
                                                        job?.title ||
                                                        "Unknown Job"
                                                    }
                                                </strong>

                                                <small>
                                                    {
                                                        job?.company ||
                                                        "Unknown Company"
                                                    }
                                                </small>
                                            </div>

                                            <div>
                                                <span>
                                                    Location
                                                </span>

                                                <strong>
                                                    {
                                                        job?.location ||
                                                        "—"
                                                    }
                                                </strong>
                                            </div>

                                            <div>
                                                <span>
                                                    Job Status
                                                </span>

                                                <strong
                                                    className={
                                                        job?.status ===
                                                        "active"
                                                            ? "admin-job-active-text"
                                                            : "admin-job-closed-text"
                                                    }
                                                >
                                                    {job?.status ===
                                                    "active"
                                                        ? "Active"
                                                        : "Closed"}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>
                                                    Applied On
                                                </span>

                                                <strong>
                                                    {formatDate(
                                                        application.createdAt
                                                    )}
                                                </strong>
                                            </div>

                                        </div>

                                        {/* COVER LETTER */}

                                        {application.coverLetter && (
                                            <div className="admin-cover-letter">

                                                <span>
                                                    Cover Letter
                                                </span>

                                                <p>
                                                    {
                                                        application.coverLetter
                                                    }
                                                </p>

                                            </div>
                                        )}

                                        {/* ACTIONS */}

                                        <div className="admin-application-actions">

                                            {application.resume ? (
                                                <button
                                                    className="admin-resume-btn"
                                                    onClick={() =>
                                                        handleViewResume(
                                                            application.resume
                                                        )
                                                    }
                                                >
                                                    View Resume
                                                </button>
                                            ) : (
                                                <span className="admin-no-resume">
                                                    No Resume
                                                </span>
                                            )}

                                            <button
                                                className="admin-view-job-btn"
                                                onClick={() =>
                                                    window.location.href =
                                                        `/jobs/${job?._id}`
                                                }
                                                disabled={
                                                    !job?._id
                                                }
                                            >
                                                View Job
                                            </button>

                                        </div>

                                    </div>
                                );
                            }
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

export default AdminApplications;
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import "./AdminJobs.css";

function AdminJobs() {
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [closingJobId, setClosingJobId] = useState(null);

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
    // FETCH JOBS
    // =========================

    useEffect(() => {
        const fetchJobs = async () => {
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
                    `${API_URL}/api/admin/jobs`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setJobs(response.data.jobs || []);
            } catch (error) {
                console.error(
                    "ADMIN JOBS ERROR:",
                    error
                );

                showToast(
                    error.response?.data?.message ||
                    "Failed to load jobs.",
                    "error"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [token, API_URL]);

    // =========================
    // FILTER JOBS
    // =========================

    const filteredJobs = useMemo(() => {
        return jobs.filter((job) => {
            const searchValue =
                search.trim().toLowerCase();

            const matchesSearch =
                !searchValue ||
                job.title
                    ?.toLowerCase()
                    .includes(searchValue) ||
                job.company
                    ?.toLowerCase()
                    .includes(searchValue) ||
                job.recruiter?.name
                    ?.toLowerCase()
                    .includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                job.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [jobs, search, statusFilter]);

    // =========================
    // CLOSE JOB
    // =========================

    const handleCloseJob = async (job) => {
        if (job.status === "closed") {
            return;
        }

        setClosingJobId(job._id);

        try {
            const response = await axios.put(
                `${API_URL}/api/admin/jobs/${job._id}/close`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setJobs((currentJobs) =>
                currentJobs.map((currentJob) =>
                    currentJob._id === job._id
                        ? {
                            ...currentJob,
                            status: "closed"
                        }
                        : currentJob
                )
            );

            showToast(
                response.data.message ||
                "Job closed successfully.",
                "success"
            );
        } catch (error) {
            console.error(
                "CLOSE JOB ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                "Failed to close job.",
                "error"
            );
        } finally {
            setClosingJobId(null);
        }
    };

    // =========================
    // FORMAT SALARY
    // =========================

    const formatSalary = (job) => {
        const min = Number(job.salary?.min || 0);
        const max = Number(job.salary?.max || 0);

        if (min === 0 && max === 0) {
            return "Not specified";
        }

        if (min === max) {
            return `₹${min.toLocaleString("en-IN")}`;
        }

        return `₹${min.toLocaleString(
            "en-IN"
        )} - ₹${max.toLocaleString("en-IN")}`;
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
    // FORMAT JOB TYPE
    // =========================

    const formatJobType = (value) => {
        if (!value) {
            return "—";
        }

        return value
            .split("-")
            .map(
                (word) =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1)
            )
            .join(" ");
    };

    // =========================
    // FORMAT EXPERIENCE
    // =========================

    const formatExperience = (value) => {
        if (!value) {
            return "—";
        }

        return (
            value.charAt(0).toUpperCase() +
            value.slice(1)
        );
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <main className="admin-jobs-page">
                <div className="admin-jobs-container">
                    <div className="admin-jobs-loading">
                        <div className="admin-jobs-spinner"></div>
                        <p>Loading jobs...</p>
                    </div>
                </div>
            </main>
        );
    }

    // =========================
    // UI
    // =========================

    return (
        <main className="admin-jobs-page">
            <div className="admin-jobs-container">

                {/* HEADER */}

                <div className="admin-jobs-header">
                    <div>
                        <p className="admin-jobs-label">
                            ADMIN PORTAL
                        </p>

                        <h1>Job Management</h1>

                        <p className="admin-jobs-subtitle">
                            Monitor and manage all jobs posted
                            on JobFlow.
                        </p>
                    </div>

                    <div className="admin-job-count">
                        <strong>{jobs.length}</strong>
                        <span>Total Jobs</span>
                    </div>
                </div>

                {/* FILTERS */}

                <div className="admin-jobs-toolbar">

                    <div className="admin-job-search">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search by title, company or recruiter..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    <select
                        className="admin-job-status-filter"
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

                        <option value="active">
                            Active
                        </option>

                        <option value="closed">
                            Closed
                        </option>
                    </select>

                </div>

                {/* RESULTS */}

                <div className="admin-jobs-results">
                    Showing{" "}
                    <strong>
                        {filteredJobs.length}
                    </strong>{" "}
                    of{" "}
                    <strong>{jobs.length}</strong>{" "}
                    jobs
                </div>

                {/* JOB LIST */}

                {filteredJobs.length === 0 ? (
                    <div className="admin-jobs-empty">
                        <div>🔍</div>

                        <h2>No jobs found</h2>

                        <p>
                            Try changing your search or
                            status filter.
                        </p>
                    </div>
                ) : (
                    <div className="admin-jobs-list">

                        {filteredJobs.map((job) => (
                            <div
                                className="admin-job-card"
                                key={job._id}
                            >

                                {/* TOP */}

                                <div className="admin-job-top">

                                    <div className="admin-job-title-section">

                                        <div className="admin-job-icon">
                                            {job.company
                                                ?.charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div>
                                            <h2>
                                                {job.title}
                                            </h2>

                                            <p>
                                                {job.company}
                                            </p>
                                        </div>

                                    </div>

                                    <span
                                        className={`admin-job-status ${job.status ===
                                                "active"
                                                ? "active"
                                                : "closed"
                                            }`}
                                    >
                                        <span className="admin-job-status-dot"></span>

                                        {job.status ===
                                            "active"
                                            ? "Active"
                                            : "Closed"}
                                    </span>

                                </div>

                                {/* DETAILS */}

                                <div className="admin-job-details">

                                    <div>
                                        <span>
                                            Recruiter
                                        </span>

                                        <strong>
                                            {job.recruiter
                                                ?.name ||
                                                "Unknown"}
                                        </strong>

                                        <small>
                                            {job.recruiter
                                                ?.email ||
                                                "—"}
                                        </small>
                                    </div>

                                    <div>
                                        <span>
                                            Location
                                        </span>

                                        <strong>
                                            {job.location ||
                                                "—"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Job Type
                                        </span>

                                        <strong>
                                            {formatJobType(
                                                job.jobType
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Experience
                                        </span>

                                        <strong>
                                            {formatExperience(
                                                job.experienceLevel
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Salary
                                        </span>

                                        <strong>
                                            {formatSalary(
                                                job
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Deadline
                                        </span>

                                        <strong>
                                            {formatDate(
                                                job.deadline
                                            )}
                                        </strong>
                                    </div>

                                </div>

                                {/* SKILLS */}

                                {job.skills?.length > 0 && (
                                    <div className="admin-job-skills">
                                        {job.skills
                                            .slice(0, 6)
                                            .map(
                                                (
                                                    skill
                                                ) => (
                                                    <span
                                                        key={
                                                            skill
                                                        }
                                                    >
                                                        {
                                                            skill
                                                        }
                                                    </span>
                                                )
                                            )}

                                        {job.skills.length >
                                            6 && (
                                                <span>
                                                    +
                                                    {job.skills
                                                        .length -
                                                        6}
                                                </span>
                                            )}
                                    </div>
                                )}

                                {/* ACTIONS */}

                                <div className="admin-job-actions">

                                    <button
                                        className="admin-view-job-btn"
                                        onClick={() =>
                                            navigate(
                                                `/jobs/${job._id}`
                                            )
                                        }
                                    >
                                        View Job
                                    </button>

                                    {job.status ===
                                        "active" && (
                                            <button
                                                className="admin-close-job-btn"
                                                disabled={
                                                    closingJobId ===
                                                    job._id
                                                }
                                                onClick={() =>
                                                    handleCloseJob(
                                                        job
                                                    )
                                                }
                                            >
                                                {closingJobId ===
                                                    job._id
                                                    ? "Closing..."
                                                    : "Close Job"}
                                            </button>
                                        )}

                                </div>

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

export default AdminJobs;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Toast from "../components/Toast";
import "./RecruiterJobs.css";

function RecruiterJobs() {
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const [editingJobId, setEditingJobId] = useState(null);

    const [editForm, setEditForm] = useState({
        title: "",
        company: "",
        description: "",
        location: "",
        salaryMin: "",
        salaryMax: "",
        jobType: "full-time",
        experienceLevel: "fresher",
        skills: "",
        deadline: ""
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
    // FETCH RECRUITER JOBS
    // =========================

    useEffect(() => {
        const fetchJobs = async () => {
            if (!token) {
                showToast(
                    "Please login to view your jobs.",
                    "error"
                );

                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/jobs/recruiter/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setJobs(response.data.jobs || []);
            } catch (error) {
                console.error(
                    "FETCH RECRUITER JOBS ERROR:",
                    error
                );

                showToast(
                    error.response?.data?.message ||
                    "Failed to load your jobs.",
                    "error"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [token, API_URL]);

    // =========================
    // EDIT JOB
    // =========================

    const handleEditClick = (job) => {
        setEditingJobId(job._id);

        setEditForm({
            title: job.title || "",
            company: job.company || "",
            description: job.description || "",
            location: job.location || "",
            salaryMin: job.salary?.min ?? "",
            salaryMax: job.salary?.max ?? "",
            jobType: job.jobType || "full-time",
            experienceLevel:
                job.experienceLevel || "fresher",
            skills: job.skills?.join(", ") || "",
            deadline: job.deadline
                ? job.deadline.substring(0, 10)
                : ""
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditForm((currentForm) => ({
            ...currentForm,
            [name]: value
        }));
    };

    const handleCancelEdit = () => {
        setEditingJobId(null);

        setEditForm({
            title: "",
            company: "",
            description: "",
            location: "",
            salaryMin: "",
            salaryMax: "",
            jobType: "full-time",
            experienceLevel: "fresher",
            skills: "",
            deadline: ""
        });
    };

    // =========================
    // UPDATE JOB
    // =========================

    const handleUpdateJob = async (event, jobId) => {
        event.preventDefault();

        try {
            const response = await axios.put(
                `${API_URL}/api/jobs/recruiter/${jobId}`,
                {
                    title: editForm.title,
                    company: editForm.company,
                    description: editForm.description,
                    location: editForm.location,
                    salary: {
                        min: Number(editForm.salaryMin),
                        max: Number(editForm.salaryMax)
                    },
                    jobType: editForm.jobType,
                    experienceLevel:
                        editForm.experienceLevel,
                    skills: editForm.skills
                        .split(",")
                        .map((skill) => skill.trim())
                        .filter(Boolean),
                    deadline: editForm.deadline
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setJobs((currentJobs) =>
                currentJobs.map((job) =>
                    job._id === jobId
                        ? response.data.job
                        : job
                )
            );

            setEditingJobId(null);

            showToast(
                response.data.message ||
                "Job updated successfully.",
                "success"
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        } catch (error) {
            console.error(
                "UPDATE JOB ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                "Failed to update job.",
                "error"
            );
        }
    };

    // =========================
    // CLOSE JOB
    // =========================

    const handleCloseJob = async (jobId) => {
        try {
            const response = await axios.put(
                `${API_URL}/api/jobs/recruiter/${jobId}/close`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setJobs((currentJobs) =>
                currentJobs.map((job) =>
                    job._id === jobId
                        ? response.data.job
                        : job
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
        }
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <main className="recruiter-jobs-page">
                <div className="recruiter-jobs-container">
                    <div className="recruiter-jobs-loading">
                        <div className="loading-spinner"></div>
                        <p>Loading your jobs...</p>
                    </div>
                </div>
            </main>
        );
    }

    // =========================
    // UI
    // =========================

    return (
        <main className="recruiter-jobs-page">
            <div className="recruiter-jobs-container">

                {/* PAGE HEADER */}

                <div className="recruiter-jobs-header">
                    <div>
                        <p className="recruiter-jobs-label">
                            RECRUITER PORTAL
                        </p>

                        <h1>My Jobs</h1>

                        <p className="recruiter-jobs-subtitle">
                            Manage your job listings and
                            recruitment opportunities.
                        </p>
                    </div>

                    <button
                        className="post-job-header-btn"
                        onClick={() =>
                            navigate("/recruiter/jobs/create")
                        }
                    >
                        + Post New Job
                    </button>
                </div>

                {/* JOB LIST */}

                {jobs.length === 0 ? (
                    <div className="recruiter-jobs-empty">
                        <div className="empty-icon">📋</div>

                        <h2>No jobs found</h2>

                        <p>
                            You haven't posted any jobs yet.
                        </p>

                        <button
                            className="empty-post-btn"
                            onClick={() =>
                                navigate(
                                    "/recruiter/jobs/create"
                                )
                            }
                        >
                            Post Your First Job
                        </button>
                    </div>
                ) : (
                    <div className="recruiter-jobs-list">

                        {jobs.map((job) => (

                            <div
                                className={`recruiter-job-card ${job.status === "closed"
                                        ? "closed-card"
                                        : ""
                                    }`}
                                key={job._id}
                            >

                                {/* EDIT MODE */}

                                {editingJobId === job._id ? (

                                    <form
                                        className="recruiter-job-edit-form"
                                        onSubmit={(event) =>
                                            handleUpdateJob(
                                                event,
                                                job._id
                                            )
                                        }
                                    >

                                        {/* EDIT HEADER */}

                                        <div className="edit-form-header">
                                            <div>
                                                <span className="edit-form-label">
                                                    EDIT JOB
                                                </span>

                                                <h2>
                                                    Update Job Listing
                                                </h2>

                                                <p>
                                                    Make changes to your
                                                    job posting and save
                                                    when you're done.
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                className="edit-close-icon"
                                                onClick={
                                                    handleCancelEdit
                                                }
                                            >
                                                ×
                                            </button>
                                        </div>

                                        {/* BASIC INFORMATION */}

                                        <div className="edit-form-section">

                                            <div className="edit-section-heading">
                                                <span>01</span>

                                                <div>
                                                    <h3>
                                                        Basic Information
                                                    </h3>

                                                    <p>
                                                        Update the main
                                                        job information.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="recruiter-job-edit-grid">

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Job Title
                                                    </label>

                                                    <input
                                                        name="title"
                                                        value={
                                                            editForm.title
                                                        }
                                                        onChange={
                                                            handleEditChange
                                                        }
                                                        placeholder="e.g. MERN Stack Developer"
                                                        required
                                                    />
                                                </div>

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Company
                                                    </label>

                                                    <input
                                                        name="company"
                                                        value={
                                                            editForm.company
                                                        }
                                                        onChange={
                                                            handleEditChange
                                                        }
                                                        placeholder="Company name"
                                                        required
                                                    />
                                                </div>

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Location
                                                    </label>

                                                    <input
                                                        name="location"
                                                        value={
                                                            editForm.location
                                                        }
                                                        onChange={
                                                            handleEditChange
                                                        }
                                                        placeholder="e.g. Chennai"
                                                        required
                                                    />
                                                </div>

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Application Deadline
                                                    </label>

                                                    <input
                                                        type="date"
                                                        name="deadline"
                                                        value={
                                                            editForm.deadline
                                                        }
                                                        onChange={
                                                            handleEditChange
                                                        }
                                                        required
                                                    />
                                                </div>

                                            </div>
                                        </div>

                                        {/* DESCRIPTION */}

                                        <div className="edit-form-section">

                                            <div className="edit-section-heading">
                                                <span>02</span>

                                                <div>
                                                    <h3>
                                                        Job Description
                                                    </h3>

                                                    <p>
                                                        Describe the role
                                                        and responsibilities.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="recruiter-job-field">

                                                <textarea
                                                    name="description"
                                                    value={
                                                        editForm.description
                                                    }
                                                    onChange={
                                                        handleEditChange
                                                    }
                                                    rows="6"
                                                    placeholder="Describe the responsibilities, requirements and expectations..."
                                                    required
                                                />

                                                <small>
                                                    Keep the description
                                                    clear and informative
                                                    for candidates.
                                                </small>

                                            </div>
                                        </div>

                                        {/* COMPENSATION & TYPE */}

                                        <div className="edit-form-section">

                                            <div className="edit-section-heading">
                                                <span>03</span>

                                                <div>
                                                    <h3>
                                                        Job Details
                                                    </h3>

                                                    <p>
                                                        Set salary, job type
                                                        and experience level.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="recruiter-job-edit-grid">

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Minimum Salary
                                                    </label>

                                                    <div className="input-with-prefix">
                                                        <span>₹</span>

                                                        <input
                                                            type="number"
                                                            name="salaryMin"
                                                            min="0"
                                                            value={
                                                                editForm.salaryMin
                                                            }
                                                            onChange={
                                                                handleEditChange
                                                            }
                                                            placeholder="0"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Maximum Salary
                                                    </label>

                                                    <div className="input-with-prefix">
                                                        <span>₹</span>

                                                        <input
                                                            type="number"
                                                            name="salaryMax"
                                                            min="0"
                                                            value={
                                                                editForm.salaryMax
                                                            }
                                                            onChange={
                                                                handleEditChange
                                                            }
                                                            placeholder="0"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Job Type
                                                    </label>

                                                    <select
                                                        name="jobType"
                                                        value={
                                                            editForm.jobType
                                                        }
                                                        onChange={
                                                            handleEditChange
                                                        }
                                                    >
                                                        <option value="full-time">
                                                            Full-time
                                                        </option>

                                                        <option value="part-time">
                                                            Part-time
                                                        </option>

                                                        <option value="internship">
                                                            Internship
                                                        </option>

                                                        <option value="contract">
                                                            Contract
                                                        </option>

                                                        <option value="freelance">
                                                            Freelance
                                                        </option>
                                                    </select>
                                                </div>

                                                <div className="recruiter-job-field">
                                                    <label>
                                                        Experience Level
                                                    </label>

                                                    <select
                                                        name="experienceLevel"
                                                        value={
                                                            editForm.experienceLevel
                                                        }
                                                        onChange={
                                                            handleEditChange
                                                        }
                                                    >
                                                        <option value="fresher">
                                                            Fresher
                                                        </option>

                                                        <option value="junior">
                                                            Junior
                                                        </option>

                                                        <option value="mid">
                                                            Mid
                                                        </option>

                                                        <option value="senior">
                                                            Senior
                                                        </option>
                                                    </select>
                                                </div>

                                            </div>
                                        </div>

                                        {/* SKILLS */}

                                        <div className="edit-form-section">

                                            <div className="edit-section-heading">
                                                <span>04</span>

                                                <div>
                                                    <h3>
                                                        Required Skills
                                                    </h3>

                                                    <p>
                                                        Add skills candidates
                                                        should have.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="recruiter-job-field">

                                                <input
                                                    name="skills"
                                                    value={
                                                        editForm.skills
                                                    }
                                                    onChange={
                                                        handleEditChange
                                                    }
                                                    placeholder="JavaScript, React, Node.js, MongoDB"
                                                />

                                                <small>
                                                    Separate each skill
                                                    with a comma.
                                                </small>

                                            </div>
                                        </div>

                                        {/* FORM ACTIONS */}

                                        <div className="edit-form-actions">

                                            <button
                                                type="button"
                                                className="cancel-job-btn"
                                                onClick={
                                                    handleCancelEdit
                                                }
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                className="save-job-btn"
                                            >
                                                ✓ Save Changes
                                            </button>

                                        </div>

                                    </form>

                                ) : (

                                    /* NORMAL JOB CARD */

                                    <>
                                        <div className="recruiter-job-card-header">

                                            <div>
                                                <div className="job-title-row">

                                                    <h2>
                                                        {job.title}
                                                    </h2>

                                                    <span
                                                        className={`job-status ${job.status ===
                                                                "active"
                                                                ? "active"
                                                                : "closed"
                                                            }`}
                                                    >
                                                        {job.status}
                                                    </span>

                                                </div>

                                                <p className="job-company">
                                                    {job.company}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="recruiter-job-details">

                                            <span>
                                                📍 {job.location}
                                            </span>

                                            <span>
                                                💼 {job.jobType}
                                            </span>

                                            <span>
                                                🎓{" "}
                                                {job.experienceLevel}
                                            </span>

                                            <span>
                                                💰 ₹
                                                {job.salary?.min?.toLocaleString(
                                                    "en-IN"
                                                )}{" "}
                                                - ₹
                                                {job.salary?.max?.toLocaleString(
                                                    "en-IN"
                                                )}
                                            </span>

                                        </div>

                                        <p className="recruiter-job-description">
                                            {job.description}
                                        </p>

                                        <div className="recruiter-job-skills">

                                            {job.skills?.map(
                                                (skill) => (
                                                    <span
                                                        key={skill}
                                                    >
                                                        {skill}
                                                    </span>
                                                )
                                            )}

                                        </div>

                                        <div className="recruiter-job-footer">

                                            <span className="job-deadline">
                                                Deadline:{" "}
                                                {new Date(
                                                    job.deadline
                                                ).toLocaleDateString(
                                                    "en-IN"
                                                )}
                                            </span>

                                            <div className="recruiter-job-actions">

                                                {job.status ===
                                                    "active" ? (
                                                    <>
                                                        <button
                                                            className="edit-job-btn"
                                                            onClick={() =>
                                                                handleEditClick(
                                                                    job
                                                                )
                                                            }
                                                        >
                                                            Edit Job
                                                        </button>

                                                        <button
                                                            className="close-job-btn"
                                                            onClick={() =>
                                                                handleCloseJob(
                                                                    job._id
                                                                )
                                                            }
                                                        >
                                                            Close Job
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        className="view-job-btn"
                                                        onClick={() =>
                                                            navigate(
                                                                `/jobs/${job._id}`
                                                            )
                                                        }
                                                    >
                                                        View Job
                                                    </button>
                                                )}

                                            </div>

                                        </div>
                                    </>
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

export default RecruiterJobs;
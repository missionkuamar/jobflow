import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import Toast from "../components/Toast";
import "./JobDetails.css";

const API_URL = import.meta.env.VITE_API_URL;

function JobDetails() {
    const { id } = useParams();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showApplyForm, setShowApplyForm] = useState(false);
    const [coverLetter, setCoverLetter] = useState("");
    const [resume, setResume] = useState(null);

    const [applyLoading, setApplyLoading] = useState(false);

    const [isSaved, setIsSaved] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);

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
        const fetchJob = async () => {
            try {
                const response = await axios.get(
                    `${API_URL}/api/jobs/${id}`
                );

                setJob(response.data.job);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                        "Failed to load job details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    useEffect(() => {
        const checkSavedJob = async () => {
            const token = localStorage.getItem("jobflowToken");

            if (!token) {
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/saved-jobs/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const savedJobs =
                    response.data.savedJobs || [];

                const alreadySaved = savedJobs.some(
                    (savedJob) =>
                        savedJob.job?._id === id
                );

                setIsSaved(alreadySaved);
            } catch (error) {
                console.error(
                    "CHECK SAVED JOB ERROR:",
                    error
                );
            }
        };

        checkSavedJob();
    }, [id]);

    const handleSaveJob = async () => {
        const token = localStorage.getItem("jobflowToken");

        if (!token) {
            showToast(
                "Please login before saving a job.",
                "error"
            );
            return;
        }

        try {
            setSaveLoading(true);

            if (!isSaved) {
                const response = await axios.post(
                    `${API_URL}/api/saved-jobs`,
                    {
                        jobId: id
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setIsSaved(true);

                showToast(
                    response.data.message ||
                        "Job saved successfully.",
                    "success"
                );
            } else {
                const response = await axios.delete(
                    `${API_URL}/api/saved-jobs/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setIsSaved(false);

                showToast(
                    response.data.message ||
                        "Job removed from saved jobs.",
                    "success"
                );
            }
        } catch (error) {
            console.error(
                "SAVE JOB ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to update saved job.",
                "error"
            );
        } finally {
            setSaveLoading(false);
        }
    };

    const handleResumeChange = (event) => {
        const file = event.target.files[0];

        if (!file) {
            setResume(null);
            return;
        }

        if (file.type !== "application/pdf") {
            showToast(
                "Only PDF files are allowed.",
                "error"
            );

            setResume(null);
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast(
                "Resume file must be 5 MB or smaller.",
                "error"
            );

            setResume(null);
            event.target.value = "";
            return;
        }

        setResume(file);
    };

    const handleApply = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("jobflowToken");

        if (!token) {
            showToast(
                "Please login before applying for a job.",
                "error"
            );
            return;
        }

        setToast({
            message: "",
            type: "success"
        });

        setApplyLoading(true);

        try {
            const formData = new FormData();

            formData.append("jobId", id);
            formData.append(
                "coverLetter",
                coverLetter
            );

            if (resume) {
                formData.append("resume", resume);
            }

            const response = await axios.post(
                `${API_URL}/api/applications`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            showToast(
                response.data.message ||
                    "Application submitted successfully.",
                "success"
            );

            setCoverLetter("");
            setResume(null);
            setShowApplyForm(false);
        } catch (error) {
            console.error(
                "SUBMIT APPLICATION ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to submit application.",
                "error"
            );
        } finally {
            setApplyLoading(false);
        }
    };

    if (loading) {
        return (
            <main className="job-details-page">
                <p className="job-details-message">
                    Loading job details...
                </p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="job-details-page">
                <div className="job-details-error">
                    {error}
                </div>

                <Toast
                    message={toast.message}
                    type={toast.type}
                />
            </main>
        );
    }

    return (
        <main className="job-details-page">
            <div className="job-details-container">

                <Link
                    to="/jobs"
                    className="back-link"
                >
                    ← Back to Jobs
                </Link>

                <div className="job-details-card">

                    <div className="job-details-header">

                        <div>
                            <p className="job-details-company">
                                {job.company}
                            </p>

                            <h1>{job.title}</h1>

                            <p className="job-location">
                                📍 {job.location}
                            </p>
                        </div>

                        <span className="job-details-status">
                            {job.status}
                        </span>

                    </div>

                    <button
                        type="button"
                        onClick={handleSaveJob}
                        disabled={saveLoading}
                        style={{
                            display: "block",
                            margin: "20px 0",
                            padding: "12px 20px",
                            background: "#2563eb",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontSize: "16px"
                        }}
                    >
                        {saveLoading
                            ? "Updating..."
                            : isSaved
                                ? "★ Saved"
                                : "☆ Save Job"}
                    </button>

                    <div className="job-details-info">

                        <div>
                            <span>Salary</span>

                            <strong>
                                ₹
                                {job.salary.min.toLocaleString(
                                    "en-IN"
                                )}
                                {" - "}
                                ₹
                                {job.salary.max.toLocaleString(
                                    "en-IN"
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>Job Type</span>

                            <strong>
                                {job.jobType}
                            </strong>
                        </div>

                        <div>
                            <span>Experience</span>

                            <strong>
                                {job.experienceLevel}
                            </strong>
                        </div>

                        <div>
                            <span>Deadline</span>

                            <strong>
                                {new Date(
                                    job.deadline
                                ).toLocaleDateString(
                                    "en-IN"
                                )}
                            </strong>
                        </div>

                    </div>

                    <section className="job-section">
                        <h2>Job Description</h2>

                        <p>
                            {job.description}
                        </p>
                    </section>

                    <section className="job-section">
                        <h2>Required Skills</h2>

                        <div className="details-skills">
                            {job.skills.length > 0 ? (
                                job.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="details-skill"
                                    >
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <p>
                                    No specific skills listed.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="job-section recruiter-section">
                        <h2>Recruiter</h2>

                        <p>
                            {job.recruiter.name}
                        </p>

                        <span>
                            {job.recruiter.email}
                        </span>
                    </section>

                    {job.status === "active" && (
                        <div className="apply-section">

                            {!showApplyForm && (
                                <button
                                    className="apply-btn"
                                    onClick={() => {
                                        setShowApplyForm(true);

                                        setToast({
                                            message: "",
                                            type: "success"
                                        });
                                    }}
                                >
                                    Apply for this Job
                                </button>
                            )}

                            {showApplyForm && (
                                <div className="application-form">

                                    <h2>
                                        Apply for this Job
                                    </h2>

                                    <form onSubmit={handleApply}>

                                        <div className="form-group">

                                            <label htmlFor="coverLetter">
                                                Cover Letter
                                            </label>

                                            <textarea
                                                id="coverLetter"
                                                value={coverLetter}
                                                onChange={(event) =>
                                                    setCoverLetter(
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Tell the recruiter why you are interested in this position..."
                                                rows="7"
                                                maxLength="2000"
                                            />

                                            <small>
                                                {coverLetter.length}/2000
                                            </small>

                                        </div>

                                        <div className="form-group">

                                            <label htmlFor="resume">
                                                Resume (PDF)
                                            </label>

                                            <input
                                                id="resume"
                                                type="file"
                                                accept="application/pdf,.pdf"
                                                onChange={handleResumeChange}
                                            />

                                            <small>
                                                PDF only • Maximum 5 MB
                                            </small>

                                            {resume && (
                                                <p className="selected-resume">
                                                    Selected: {resume.name}
                                                </p>
                                            )}

                                        </div>

                                        <button
                                            type="submit"
                                            className="apply-btn"
                                            disabled={applyLoading}
                                        >
                                            {applyLoading
                                                ? "Submitting..."
                                                : "Submit Application"}
                                        </button>

                                    </form>

                                </div>
                            )}

                        </div>
                    )}

                    {job.status === "closed" && (
                        <div className="closed-job-notice">
                            <strong>Applications are closed</strong>

                            <p>
                                This job is no longer accepting applications.
                            </p>
                        </div>
                    )}

                </div>

            </div>

            <Toast
                message={toast.message}
                type={toast.type}
            />

        </main>
    );
}

export default JobDetails;
import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./SavedJobs.css";

const API_URL = import.meta.env.VITE_API_URL;

function SavedJobs() {
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingJobId, setRemovingJobId] = useState(null);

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

    const fetchSavedJobs = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${API_URL}/api/saved-jobs/my`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSavedJobs(response.data.savedJobs || []);
        } catch (error) {
            console.error(
                "FETCH SAVED JOBS ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to load saved jobs.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSavedJobs();
    }, [API_URL]);

    const handleRemoveJob = async (jobId) => {
        try {
            setRemovingJobId(jobId);

            const response = await axios.delete(
                `${API_URL}/api/saved-jobs/${jobId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSavedJobs((currentSavedJobs) =>
                currentSavedJobs.filter(
                    (savedJob) =>
                        savedJob.job?._id !== jobId
                )
            );

            showToast(
                response.data.message ||
                    "Job removed from saved jobs.",
                "success"
            );
        } catch (error) {
            console.error(
                "REMOVE SAVED JOB ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to remove saved job.",
                "error"
            );
        } finally {
            setRemovingJobId(null);
        }
    };

    if (loading) {
        return (
            <main className="saved-jobs-page">
                <div className="saved-jobs-container">
                    <div className="saved-jobs-loading">
                        <p>Loading saved jobs...</p>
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
        <main className="saved-jobs-page">
            <div className="saved-jobs-container">

                <div className="saved-jobs-header">
                    <p className="saved-jobs-label">
                        CANDIDATE
                    </p>

                    <h1>Saved Jobs</h1>

                    <p>
                        Keep track of the jobs you want to
                        apply for later.
                    </p>
                </div>

                {savedJobs.length === 0 ? (
                    <div className="no-saved-jobs">
                        <h2>No saved jobs</h2>

                        <p>
                            Jobs you save will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="saved-jobs-list">
                        {savedJobs.map((savedJob) => (
                            <div
                                className="saved-job-card"
                                key={savedJob._id}
                            >
                                <div className="saved-job-header">
                                    <div>
                                        <h2 className="saved-job-title">
                                            {savedJob.job?.title ||
                                                "Job unavailable"}
                                        </h2>

                                        <p className="saved-job-company">
                                            {savedJob.job?.company ||
                                                "Company unavailable"}
                                        </p>
                                    </div>
                                </div>

                                <div className="saved-job-details">

                                    <div className="saved-job-detail">
                                        <span>
                                            Location
                                        </span>

                                        <strong>
                                            {savedJob.job?.location ||
                                                "N/A"}
                                        </strong>
                                    </div>

                                    <div className="saved-job-detail">
                                        <span>
                                            Job Type
                                        </span>

                                        <strong>
                                            {savedJob.job?.jobType ||
                                                "N/A"}
                                        </strong>
                                    </div>

                                    <div className="saved-job-detail">
                                        <span>
                                            Experience
                                        </span>

                                        <strong>
                                            {savedJob.job
                                                ?.experienceLevel ||
                                                "N/A"}
                                        </strong>
                                    </div>

                                </div>

                                <button
                                    className="remove-saved-btn"
                                    onClick={() =>
                                        handleRemoveJob(
                                            savedJob.job?._id
                                        )
                                    }
                                    disabled={
                                        removingJobId ===
                                        savedJob.job?._id
                                    }
                                >
                                    {removingJobId ===
                                    savedJob.job?._id
                                        ? "Removing..."
                                        : "Remove Saved Job"}
                                </button>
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

export default SavedJobs;
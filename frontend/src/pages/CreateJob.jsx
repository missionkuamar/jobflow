import { useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./CreateJob.css";

const API_URL = import.meta.env.VITE_API_URL;

function CreateJob() {
    const [form, setForm] = useState({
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

    const [loading, setLoading] = useState(false);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value
        }));
    };

    const showToast = (message, type = "success") => {
        setToast({
            message,
            type
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);

        setToast({
            message: "",
            type: "success"
        });

        try {
            const token = localStorage.getItem("jobflowToken");

            const response = await axios.post(
                `${API_URL}/api/jobs`,
                {
                    title: form.title,
                    company: form.company,
                    description: form.description,
                    location: form.location,
                    salary: {
                        min: Number(form.salaryMin),
                        max: Number(form.salaryMax)
                    },
                    jobType: form.jobType,
                    experienceLevel: form.experienceLevel,
                    skills: form.skills
                        .split(",")
                        .map((skill) => skill.trim())
                        .filter(Boolean),
                    deadline: form.deadline
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            showToast(
                response.data.message ||
                    "Job created successfully.",
                "success"
            );

            setForm({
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
        } catch (error) {
            console.error(
                "CREATE JOB ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                    "Failed to create job.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="create-job-page">
            <div className="create-job-container">
                <div className="create-job-header">
                    <p className="create-job-label">
                        RECRUITER PORTAL
                    </p>

                    <h1>Post a New Job</h1>

                    <p>
                        Create a job listing and connect with
                        talented candidates.
                    </p>
                </div>

                <form
                    className="create-job-form"
                    onSubmit={handleSubmit}
                >
                    <section className="create-job-section">
                        <div className="create-job-section-header">
                            <h2>Job Information</h2>

                            <p>
                                Provide the basic details about
                                the position.
                            </p>
                        </div>

                        <div className="create-job-grid">
                            <div className="create-job-field">
                                <label htmlFor="title">
                                    Job Title
                                </label>

                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="e.g. MERN Stack Developer"
                                    required
                                />
                            </div>

                            <div className="create-job-field">
                                <label htmlFor="company">
                                    Company
                                </label>

                                <input
                                    id="company"
                                    name="company"
                                    type="text"
                                    value={form.company}
                                    onChange={handleChange}
                                    placeholder="e.g. JobFlow Technologies"
                                    required
                                />
                            </div>

                            <div className="create-job-field">
                                <label htmlFor="location">
                                    Location
                                </label>

                                <input
                                    id="location"
                                    name="location"
                                    type="text"
                                    value={form.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Chennai"
                                    required
                                />
                            </div>

                            <div className="create-job-field">
                                <label htmlFor="deadline">
                                    Application Deadline
                                </label>

                                <input
                                    id="deadline"
                                    name="deadline"
                                    type="date"
                                    value={form.deadline}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="create-job-field">
                            <label htmlFor="description">
                                Job Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="6"
                                placeholder="Describe the role, responsibilities, and requirements..."
                                required
                            />
                        </div>
                    </section>

                    <section className="create-job-section">
                        <div className="create-job-section-header">
                            <h2>Job Details</h2>

                            <p>
                                Define the employment type,
                                experience level, and salary.
                            </p>
                        </div>

                        <div className="create-job-grid">
                            <div className="create-job-field">
                                <label htmlFor="jobType">
                                    Job Type
                                </label>

                                <select
                                    id="jobType"
                                    name="jobType"
                                    value={form.jobType}
                                    onChange={handleChange}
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

                            <div className="create-job-field">
                                <label htmlFor="experienceLevel">
                                    Experience Level
                                </label>

                                <select
                                    id="experienceLevel"
                                    name="experienceLevel"
                                    value={form.experienceLevel}
                                    onChange={handleChange}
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

                            <div className="create-job-field">
                                <label htmlFor="salaryMin">
                                    Minimum Salary
                                </label>

                                <input
                                    id="salaryMin"
                                    name="salaryMin"
                                    type="number"
                                    min="0"
                                    value={form.salaryMin}
                                    onChange={handleChange}
                                    placeholder="e.g. 300000"
                                />
                            </div>

                            <div className="create-job-field">
                                <label htmlFor="salaryMax">
                                    Maximum Salary
                                </label>

                                <input
                                    id="salaryMax"
                                    name="salaryMax"
                                    type="number"
                                    min="0"
                                    value={form.salaryMax}
                                    onChange={handleChange}
                                    placeholder="e.g. 600000"
                                />
                            </div>
                        </div>

                        <div className="create-job-field">
                            <label htmlFor="skills">
                                Required Skills
                            </label>

                            <input
                                id="skills"
                                name="skills"
                                type="text"
                                value={form.skills}
                                onChange={handleChange}
                                placeholder="JavaScript, React, Node.js, MongoDB"
                            />

                            <small>
                                Separate skills with commas.
                            </small>
                        </div>
                    </section>

                    <div className="create-job-actions">
                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating Job..."
                                : "Create Job"}
                        </button>
                    </div>
                </form>
            </div>

            <Toast
                message={toast.message}
                type={toast.type}
            />
        </main>
    );
}

export default CreateJob;
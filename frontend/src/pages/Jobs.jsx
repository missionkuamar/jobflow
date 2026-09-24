import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Jobs.css";

const API_URL = import.meta.env.VITE_API_URL;

function Jobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [jobType, setJobType] = useState("");
    const [experienceLevel, setExperienceLevel] = useState("");
    const [minSalary, setMinSalary] = useState("");
    const [maxSalary, setMaxSalary] = useState("");

    const [sortBy, setSortBy] = useState("newest");

    const [currentPage, setCurrentPage] = useState(1);

    const jobsPerPage = 6;

    const fetchJobs = async (filters = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (filters.search) {
                params.search = filters.search;
            }

            if (filters.location) {
                params.location = filters.location;
            }

            if (filters.jobType) {
                params.jobType = filters.jobType;
            }

            if (filters.experienceLevel) {
                params.experienceLevel = filters.experienceLevel;
            }

            if (filters.minSalary) {
                params.minSalary = filters.minSalary;
            }

            if (filters.maxSalary) {
                params.maxSalary = filters.maxSalary;
            }

            const response = await axios.get(
                `${API_URL}/api/jobs`,
                {
                    params
                }
            );

            setJobs(response.data.jobs);
            setCurrentPage(1);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load jobs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();

        fetchJobs({
            search,
            location,
            jobType,
            experienceLevel,
            minSalary,
            maxSalary
        });
    };

    const handleClearFilters = () => {
        setSearch("");
        setLocation("");
        setJobType("");
        setExperienceLevel("");
        setMinSalary("");
        setMaxSalary("");

        fetchJobs();
    };

    const handleSortChange = (event) => {
        setSortBy(event.target.value);
        setCurrentPage(1);
    };

    const sortedJobs = [...jobs].sort((a, b) => {
        if (sortBy === "newest") {
            return (
                new Date(b.createdAt) -
                new Date(a.createdAt)
            );
        }

        if (sortBy === "oldest") {
            return (
                new Date(a.createdAt) -
                new Date(b.createdAt)
            );
        }

        if (sortBy === "salary-high") {
            return (
                (b.salary?.max || 0) -
                (a.salary?.max || 0)
            );
        }

        if (sortBy === "salary-low") {
            return (
                (a.salary?.min || 0) -
                (b.salary?.min || 0)
            );
        }

        return 0;
    });

    /*
     * PAGINATION
     */

    const totalPages = Math.ceil(
        sortedJobs.length / jobsPerPage
    );

    const startIndex =
        (currentPage - 1) * jobsPerPage;

    const endIndex =
        startIndex + jobsPerPage;

    const currentJobs = sortedJobs.slice(
        startIndex,
        endIndex
    );

    const goToPage = (page) => {
        if (
            page < 1 ||
            page > totalPages
        ) {
            return;
        }

        setCurrentPage(page);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    if (loading) {
        return (
            <main className="jobs-page">
                <div className="jobs-container">
                    <p className="jobs-message">
                        Loading jobs...
                    </p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="jobs-page">
                <div className="jobs-container">
                    <div className="jobs-error">
                        {error}
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="jobs-page">
            <div className="jobs-container">

                {/* HEADER */}

                <div className="jobs-header">
                    <p className="jobs-label">
                        JOB OPPORTUNITIES
                    </p>

                    <h1>
                        Find Your Next Job
                    </h1>

                    <p>
                        Explore available opportunities on JobFlow.
                    </p>
                </div>

                {/* SEARCH AND FILTERS */}

                <form
                    className="jobs-filters"
                    onSubmit={handleSearch}
                >
                    <div className="filter-group search-group">
                        <label htmlFor="search">
                            Search
                        </label>

                        <input
                            id="search"
                            type="text"
                            placeholder="Job title, company or skill"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <div className="filter-group">
                        <label htmlFor="location">
                            Location
                        </label>

                        <input
                            id="location"
                            type="text"
                            placeholder="e.g. Chennai"
                            value={location}
                            onChange={(event) =>
                                setLocation(event.target.value)
                            }
                        />
                    </div>

                    <div className="filter-group">
                        <label htmlFor="jobType">
                            Job Type
                        </label>

                        <select
                            id="jobType"
                            value={jobType}
                            onChange={(event) =>
                                setJobType(event.target.value)
                            }
                        >
                            <option value="">
                                All Job Types
                            </option>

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

                    <div className="filter-group">
                        <label htmlFor="experienceLevel">
                            Experience
                        </label>

                        <select
                            id="experienceLevel"
                            value={experienceLevel}
                            onChange={(event) =>
                                setExperienceLevel(event.target.value)
                            }
                        >
                            <option value="">
                                All Experience Levels
                            </option>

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

                    <div className="filter-group">
                        <label htmlFor="minSalary">
                            Minimum Salary
                        </label>

                        <input
                            id="minSalary"
                            type="number"
                            min="0"
                            placeholder="₹ Minimum"
                            value={minSalary}
                            onChange={(event) =>
                                setMinSalary(event.target.value)
                            }
                        />
                    </div>

                    <div className="filter-group">
                        <label htmlFor="maxSalary">
                            Maximum Salary
                        </label>

                        <input
                            id="maxSalary"
                            type="number"
                            min="0"
                            placeholder="₹ Maximum"
                            value={maxSalary}
                            onChange={(event) =>
                                setMaxSalary(event.target.value)
                            }
                        />
                    </div>

                    <div className="filter-actions">
                        <button
                            type="submit"
                            className="search-jobs-btn"
                        >
                            Search Jobs
                        </button>

                        <button
                            type="button"
                            className="clear-filters-btn"
                            onClick={handleClearFilters}
                        >
                            Clear
                        </button>
                    </div>
                </form>

                {/* RESULTS HEADER */}

                <div className="jobs-results-header">

                    <p>
                        {sortedJobs.length}{" "}
                        {sortedJobs.length === 1
                            ? "job"
                            : "jobs"}{" "}
                        found
                    </p>

                    <div className="sort-control">
                        <label htmlFor="sortBy">
                            Sort by
                        </label>

                        <select
                            id="sortBy"
                            value={sortBy}
                            onChange={handleSortChange}
                        >
                            <option value="newest">
                                Newest
                            </option>

                            <option value="oldest">
                                Oldest
                            </option>

                            <option value="salary-high">
                                Salary: High → Low
                            </option>

                            <option value="salary-low">
                                Salary: Low → High
                            </option>
                        </select>
                    </div>

                </div>

                {/* JOB RESULTS */}

                {currentJobs.length === 0 ? (
                    <p className="jobs-message">
                        No jobs match your search criteria.
                    </p>
                ) : (
                    <div className="jobs-grid">

                        {currentJobs.map((job) => (
                            <div
                                className="job-card"
                                key={job._id}
                            >
                                <div className="job-card-header">
                                    <div>
                                        <h2>
                                            {job.title}
                                        </h2>

                                        <p className="company">
                                            {job.company}
                                        </p>
                                    </div>

                                    <span className="job-status">
                                        {job.status}
                                    </span>
                                </div>

                                <div className="job-info">
                                    <span>
                                        📍 {job.location}
                                    </span>

                                    <span>
                                        💼 {job.jobType}
                                    </span>

                                    <span>
                                        🎓 {job.experienceLevel}
                                    </span>
                                </div>

                                <div className="salary">
                                    ₹{job.salary.min.toLocaleString("en-IN")}
                                    {" - "}
                                    ₹{job.salary.max.toLocaleString("en-IN")}
                                </div>

                                <div className="skills">
                                    {job.skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="skill"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>

                                <Link
                                    to={`/jobs/${job._id}`}
                                    className="view-job-btn"
                                >
                                    View Details
                                </Link>
                            </div>
                        ))}

                    </div>
                )}

                {/* PAGINATION */}

                {totalPages > 1 && (
                    <div className="pagination">

                        <button
                            className="pagination-btn"
                            onClick={() =>
                                goToPage(currentPage - 1)
                            }
                            disabled={currentPage === 1}
                        >
                            ← Previous
                        </button>

                        <div className="pagination-pages">
                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((page) => (
                                <button
                                    key={page}
                                    className={`pagination-page ${
                                        currentPage === page
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        goToPage(page)
                                    }
                                >
                                    {page}
                                </button>
                            ))}
                        </div>

                        <button
                            className="pagination-btn"
                            onClick={() =>
                                goToPage(currentPage + 1)
                            }
                            disabled={
                                currentPage === totalPages
                            }
                        >
                            Next →
                        </button>

                    </div>
                )}

            </div>
        </main>
    );
}

export default Jobs;
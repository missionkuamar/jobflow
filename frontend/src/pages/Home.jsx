import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
    const token = localStorage.getItem("jobflowToken");

    const user = JSON.parse(
        localStorage.getItem("jobflowUser") || "null"
    );

    const isRecruiter =
        token && user?.role === "recruiter";

    const isCandidate =
        token && user?.role === "candidate";

    if (isRecruiter) {
        return (
            <main className="home recruiter-home">

                <section className="hero recruiter-hero">
                    <div className="hero-content">
                        <p className="hero-label">
                            RECRUITER PORTAL
                        </p>

                        <h1>
                            Build Your
                            <span> Dream Team</span>
                        </h1>

                        <p className="hero-description">
                            Post jobs, manage your listings,
                            review applications, and connect
                            with talented candidates through JobFlow.
                        </p>

                        <div className="hero-buttons">
                            <Link
                                to="/recruiter/dashboard"
                                className="primary-btn"
                            >
                                Recruiter Dashboard
                            </Link>

                            <Link
                                to="/recruiter/jobs/create"
                                className="secondary-btn"
                            >
                                Post a New Job
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="recruiter-actions">
                    <div className="recruiter-actions-header">
                        <p>QUICK ACTIONS</p>

                        <h2>
                            Manage your recruitment
                        </h2>

                        <span>
                            Everything you need to manage your hiring process.
                        </span>
                    </div>

                    <div className="recruiter-action-grid">

                        <Link
                            to="/recruiter/jobs"
                            className="recruiter-action-card"
                        >
                            <div className="recruiter-action-icon">
                                💼
                            </div>

                            <h3>
                                Manage Jobs
                            </h3>

                            <p>
                                View, edit, and manage the jobs
                                you have posted.
                            </p>

                            <span className="recruiter-action-link">
                                View My Jobs →
                            </span>
                        </Link>

                        <Link
                            to="/recruiter/jobs/create"
                            className="recruiter-action-card"
                        >
                            <div className="recruiter-action-icon">
                                ➕
                            </div>

                            <h3>
                                Post a Job
                            </h3>

                            <p>
                                Create a new job posting and
                                reach potential candidates.
                            </p>

                            <span className="recruiter-action-link">
                                Create Job →
                            </span>
                        </Link>

                        <Link
                            to="/recruiter/applications"
                            className="recruiter-action-card"
                        >
                            <div className="recruiter-action-icon">
                                👥
                            </div>

                            <h3>
                                Review Applications
                            </h3>

                            <p>
                                Review candidates and manage
                                their application status.
                            </p>

                            <span className="recruiter-action-link">
                                View Applications →
                            </span>
                        </Link>

                    </div>
                </section>

            </main>
        );
    }

    if (isCandidate) {
        return (
            <main className="home">
                <section className="hero">
                    <div className="hero-content">
                        <p className="hero-label">
                            YOUR CAREER STARTS HERE
                        </p>

                        <h1>
                            Find Your Next
                            <span> Opportunity</span>
                        </h1>

                        <p className="hero-description">
                            Discover jobs, connect with opportunities,
                            and manage your applications with JobFlow.
                        </p>

                        <div className="hero-buttons">
                            <Link
                                to="/jobs"
                                className="primary-btn"
                            >
                                Explore Jobs
                            </Link>

                            <Link
                                to="/applications"
                                className="secondary-btn"
                            >
                                My Applications
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="home">
            <section className="hero">
                <div className="hero-content">
                    <p className="hero-label">
                        YOUR CAREER STARTS HERE
                    </p>

                    <h1>
                        Find Your Next
                        <span> Opportunity</span>
                    </h1>

                    <p className="hero-description">
                        Discover jobs, connect with opportunities,
                        and manage your applications with JobFlow.
                    </p>

                    <div className="hero-buttons">
                        <Link
                            to="/jobs"
                            className="primary-btn"
                        >
                            Explore Jobs
                        </Link>

                        <Link
                            to="/register"
                            className="secondary-btn"
                        >
                            Create Account
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Home;
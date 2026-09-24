import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    const token = localStorage.getItem("jobflowToken");

    const user = JSON.parse(
        localStorage.getItem("jobflowUser") || "null"
    );

    const handleLogout = () => {
        localStorage.removeItem("jobflowToken");
        localStorage.removeItem("jobflowUser");
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">
                JobFlow
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/jobs">Jobs</Link>

                {/* CANDIDATE NAVIGATION */}
                {token && user?.role === "candidate" && (
                    <>
                        <Link to="/dashboard">
                            Dashboard
                        </Link>

                        <Link to="/applications">
                            My Applications
                        </Link>

                        <Link to="/saved-jobs">
                            Saved Jobs
                        </Link>

                        <Link to="/notifications">
                            Notifications
                        </Link>
                    </>
                )}

                {/* RECRUITER NAVIGATION */}
                {token && user?.role === "recruiter" && (
                    <>
                        <Link to="/recruiter/dashboard">
                            Dashboard
                        </Link>

                        <Link to="/recruiter/jobs">
                            My Jobs
                        </Link>

                        <Link to="/recruiter/jobs/create">
                            Post New Job
                        </Link>

                        <Link to="/recruiter/applications">
                            Applications
                        </Link>
                    </>
                )}

                {/* ADMIN NAVIGATION */}
                {token && user?.role === "admin" && (
                    <>
                        <Link to="/admin">
                            Dashboard
                        </Link>

                        <Link to="/admin/users">
                            Users
                        </Link>

                        <Link to="/admin/jobs">
                            Manage Jobs
                        </Link>

                        <Link to="/admin/applications">
                            Applications
                        </Link>
                    </>
                )}

                {/* PROFILE */}
                {token && user && (
                    <Link to="/profile">
                        Profile
                    </Link>
                )}

                {/* AUTH */}
                {!token ? (
                    <>
                        <Link to="/login">
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="register-btn"
                        >
                            Register
                        </Link>
                    </>
                ) : (
                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
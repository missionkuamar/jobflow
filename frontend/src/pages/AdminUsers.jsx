import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./AdminUsers.css";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    const [changingRoleId, setChangingRoleId] = useState(null);
    const [changingStatusId, setChangingStatusId] = useState(null);
    const [resettingPasswordId, setResettingPasswordId] =
        useState(null);

    const [passwordModal, setPasswordModal] = useState({
        open: false,
        user: null
    });

    const [newPassword, setNewPassword] = useState("");

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const token = localStorage.getItem("jobflowToken");
    const API_URL = import.meta.env.VITE_API_URL;

    const currentUser = JSON.parse(
        localStorage.getItem("jobflowUser") || "null"
    );

    const showToast = (message, type = "success") => {
        setToast({
            message,
            type
        });
    };

    // =========================
    // FETCH USERS
    // =========================

    useEffect(() => {
        const fetchUsers = async () => {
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
                    `${API_URL}/api/admin/users`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setUsers(response.data.users || []);
            } catch (error) {
                console.error(
                    "ADMIN USERS ERROR:",
                    error
                );

                showToast(
                    error.response?.data?.message ||
                    "Failed to load users.",
                    "error"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [token, API_URL]);

    // =========================
    // FILTER USERS
    // =========================

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const searchValue =
                search.trim().toLowerCase();

            const matchesSearch =
                !searchValue ||
                user.name
                    ?.toLowerCase()
                    .includes(searchValue) ||
                user.email
                    ?.toLowerCase()
                    .includes(searchValue);

            const matchesRole =
                roleFilter === "all" ||
                user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    // =========================
    // CHANGE ROLE
    // =========================

    const handleRoleChange = async (userId, role) => {
        if (!role) {
            return;
        }

        setChangingRoleId(userId);

        try {
            const response = await axios.put(
                `${API_URL}/api/admin/users/${userId}/role`,
                {
                    role
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsers((currentUsers) =>
                currentUsers.map((user) =>
                    user._id === userId
                        ? {
                            ...user,
                            role:
                                response.data.user.role
                        }
                        : user
                )
            );

            showToast(
                response.data.message ||
                "User role updated successfully.",
                "success"
            );
        } catch (error) {
            console.error(
                "UPDATE ROLE ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                "Failed to update user role.",
                "error"
            );
        } finally {
            setChangingRoleId(null);
        }
    };

    // =========================
    // TOGGLE USER STATUS
    // =========================

    const handleToggleStatus = async (user) => {
        setChangingStatusId(user._id);

        try {
            const response = await axios.put(
                `${API_URL}/api/admin/users/${user._id}/status`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsers((currentUsers) =>
                currentUsers.map((currentUser) =>
                    currentUser._id === user._id
                        ? {
                            ...currentUser,
                            isActive:
                                response.data.user
                                    .isActive
                        }
                        : currentUser
                )
            );

            showToast(
                response.data.message ||
                "User status updated successfully.",
                "success"
            );
        } catch (error) {
            console.error(
                "TOGGLE STATUS ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                "Failed to update user status.",
                "error"
            );
        } finally {
            setChangingStatusId(null);
        }
    };

    // =========================
    // PASSWORD MODAL
    // =========================

    const openPasswordModal = (user) => {
        setNewPassword("");

        setPasswordModal({
            open: true,
            user
        });
    };

    const closePasswordModal = () => {
        setPasswordModal({
            open: false,
            user: null
        });

        setNewPassword("");
    };

    // =========================
    // RESET PASSWORD
    // =========================

    const handleResetPassword = async (event) => {
        event.preventDefault();

        const user = passwordModal.user;

        if (!user) {
            return;
        }

        if (newPassword.length < 6) {
            showToast(
                "Password must be at least 6 characters.",
                "error"
            );

            return;
        }

        setResettingPasswordId(user._id);

        try {
            const response = await axios.put(
                `${API_URL}/api/admin/users/${user._id}/password`,
                {
                    password: newPassword
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            closePasswordModal();

            showToast(
                response.data.message ||
                "User password reset successfully.",
                "success"
            );
        } catch (error) {
            console.error(
                "RESET PASSWORD ERROR:",
                error
            );

            showToast(
                error.response?.data?.message ||
                "Failed to reset user password.",
                "error"
            );
        } finally {
            setResettingPasswordId(null);
        }
    };

    // =========================
    // CHECK CURRENT ADMIN
    // =========================

    const isCurrentAdmin = (user) => {
        return (
            currentUser?.id === user._id ||
            currentUser?._id === user._id
        );
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <main className="admin-users-page">
                <div className="admin-users-container">
                    <div className="admin-users-loading">
                        <div className="admin-users-spinner"></div>
                        <p>Loading users...</p>
                    </div>
                </div>
            </main>
        );
    }

    // =========================
    // UI
    // =========================

    return (
        <main className="admin-users-page">
            <div className="admin-users-container">

                {/* HEADER */}

                <div className="admin-users-header">
                    <div>
                        <p className="admin-users-label">
                            ADMIN PORTAL
                        </p>

                        <h1>User Management</h1>

                        <p className="admin-users-subtitle">
                            Manage JobFlow accounts, roles and
                            account status.
                        </p>
                    </div>

                    <div className="admin-user-count">
                        <strong>{users.length}</strong>
                        <span>Total Users</span>
                    </div>
                </div>

                {/* FILTERS */}

                <div className="admin-users-toolbar">

                    <div className="admin-search-wrapper">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    <select
                        className="admin-role-filter"
                        value={roleFilter}
                        onChange={(event) =>
                            setRoleFilter(
                                event.target.value
                            )
                        }
                    >
                        <option value="all">
                            All Roles
                        </option>

                        <option value="candidate">
                            Candidates
                        </option>

                        <option value="recruiter">
                            Recruiters
                        </option>

                        <option value="admin">
                            Admins
                        </option>
                    </select>

                </div>

                {/* RESULTS */}

                <div className="admin-users-results">
                    <span>
                        Showing{" "}
                        <strong>
                            {filteredUsers.length}
                        </strong>{" "}
                        of{" "}
                        <strong>
                            {users.length}
                        </strong>{" "}
                        users
                    </span>
                </div>

                {/* USER LIST */}

                {filteredUsers.length === 0 ? (
                    <div className="admin-users-empty">
                        <div>🔍</div>

                        <h2>No users found</h2>

                        <p>
                            Try changing your search or
                            role filter.
                        </p>
                    </div>
                ) : (
                    <div className="admin-users-list">

                        {filteredUsers.map((user) => {

                            const ownAccount =
                                isCurrentAdmin(user);

                            return (
                                <div
                                    className="admin-user-card"
                                    key={user._id}
                                >

                                    {/* USER INFO */}

                                    <div className="admin-user-main">

                                        <div className="admin-user-avatar">
                                            {user.name
                                                ?.charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="admin-user-info">
                                            <h2>
                                                {user.name}
                                            </h2>

                                            <p>
                                                {user.email}
                                            </p>

                                            <span>
                                                Joined{" "}
                                                {new Date(
                                                    user.createdAt
                                                ).toLocaleDateString(
                                                    "en-IN"
                                                )}
                                            </span>
                                        </div>

                                    </div>

                                    {/* ROLE */}

                                    <div className="admin-user-control">

                                        <label>
                                            Role
                                        </label>

                                        <select
                                            value={user.role}
                                            disabled={
                                                ownAccount ||
                                                changingRoleId ===
                                                user._id
                                            }
                                            onChange={(event) =>
                                                handleRoleChange(
                                                    user._id,
                                                    event.target
                                                        .value
                                                )
                                            }
                                        >
                                            <option value="candidate">
                                                Candidate
                                            </option>

                                            <option value="recruiter">
                                                Recruiter
                                            </option>

                                            <option value="admin">
                                                Admin
                                            </option>
                                        </select>

                                    </div>

                                    {/* STATUS */}

                                    <div className="admin-user-control">

                                        <label>
                                            Status
                                        </label>

                                        <span
                                            className={`admin-status ${user.isActive
                                                ? "active"
                                                : "inactive"
                                                }`}
                                        >
                                            <span className="status-dot"></span>

                                            {user.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>

                                    </div>

                                    {/* ACTIONS */}

                                    <div className="admin-user-actions">

                                        <button
                                            className={
                                                user.isActive
                                                    ? "deactivate-user-btn"
                                                    : "activate-user-btn"
                                            }
                                            disabled={
                                                ownAccount ||
                                                changingStatusId ===
                                                user._id
                                            }
                                            onClick={() =>
                                                handleToggleStatus(
                                                    user
                                                )
                                            }
                                        >
                                            {changingStatusId ===
                                                user._id
                                                ? "Updating..."
                                                : user.isActive
                                                    ? "Deactivate"
                                                    : "Activate"}
                                        </button>

                                        <button
                                            className="reset-password-btn"
                                            disabled={
                                                resettingPasswordId ===
                                                user._id
                                            }
                                            onClick={() =>
                                                openPasswordModal(
                                                    user
                                                )
                                            }
                                        >
                                            Reset Password
                                        </button>

                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

            {/* PASSWORD MODAL */}

            {passwordModal.open && (
                <div className="admin-modal-overlay">

                    <div className="admin-password-modal">

                        <div className="admin-modal-header">

                            <div>
                                <span>
                                    SECURITY
                                </span>

                                <h2>
                                    Reset Password
                                </h2>

                                <p>
                                    Set a new password for{" "}
                                    <strong>
                                        {
                                            passwordModal
                                                .user?.name
                                        }
                                    </strong>
                                    .
                                </p>
                            </div>

                            <button
                                className="admin-modal-close"
                                onClick={
                                    closePasswordModal
                                }
                            >
                                ×
                            </button>

                        </div>

                        <form
                            onSubmit={
                                handleResetPassword
                            }
                        >

                            <div className="admin-password-field">

                                <label>
                                    New Password
                                </label>

                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(event) =>
                                        setNewPassword(
                                            event.target
                                                .value
                                        )
                                    }
                                    placeholder="Minimum 6 characters"
                                    minLength="6"
                                    required
                                />

                            </div>

                            <div className="admin-modal-actions">

                                <button
                                    type="button"
                                    className="admin-modal-cancel"
                                    onClick={
                                        closePasswordModal
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-modal-confirm"
                                    disabled={
                                        resettingPasswordId ===
                                        passwordModal.user?._id
                                    }
                                >
                                    {resettingPasswordId ===
                                        passwordModal.user?._id
                                        ? "Resetting..."
                                        : "Reset Password"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            <Toast
                message={toast.message}
                type={toast.type}
            />

        </main>
    );
}

export default AdminUsers;
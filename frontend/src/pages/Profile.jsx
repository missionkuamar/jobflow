import { useEffect, useState } from "react";
import axios from "axios";
import Toast from "../components/Toast";
import "./Profile.css";

const API_URL = import.meta.env.VITE_API_URL;

function Profile() {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        location: "",
        headline: "",
        bio: "",
        skills: "",
        linkedin: "",
        github: "",
        portfolio: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    const token = localStorage.getItem("jobflowToken");

    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) {
                setToast({
                    message: "Please login to view your profile.",
                    type: "error"
                });

                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/users/me`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const user = response.data.user;

                setProfile({
                    name: user.name || "",
                    email: user.email || "",
                    phone: user.profile?.phone || "",
                    location: user.profile?.location || "",
                    headline: user.profile?.headline || "",
                    bio: user.profile?.bio || "",
                    skills: user.profile?.skills?.join(", ") || "",
                    linkedin: user.profile?.linkedin || "",
                    github: user.profile?.github || "",
                    portfolio: user.profile?.portfolio || ""
                });
            } catch (error) {
                console.error(
                    "FETCH PROFILE ERROR:",
                    error
                );

                setToast({
                    message:
                        error.response?.data?.message ||
                        "Failed to load profile.",
                    type: "error"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [token]);

    useEffect(() => {
        if (!toast.message) {
            return;
        }

        const timer = setTimeout(() => {
            setToast({
                message: "",
                type: "success"
            });
        }, 3000);

        return () => clearTimeout(timer);
    }, [toast]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setProfile((currentProfile) => ({
            ...currentProfile,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);

        setToast({
            message: "",
            type: "success"
        });

        try {
            const response = await axios.put(
                `${API_URL}/api/users/me`,
                {
                    name: profile.name,
                    phone: profile.phone,
                    location: profile.location,
                    headline: profile.headline,
                    bio: profile.bio,
                    skills: profile.skills
                        .split(",")
                        .map((skill) => skill.trim())
                        .filter(Boolean),
                    linkedin: profile.linkedin,
                    github: profile.github,
                    portfolio: profile.portfolio
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = response.data.user;

            setProfile({
                name: updatedUser.name || "",
                email: updatedUser.email || "",
                phone: updatedUser.profile?.phone || "",
                location: updatedUser.profile?.location || "",
                headline: updatedUser.profile?.headline || "",
                bio: updatedUser.profile?.bio || "",
                skills:
                    updatedUser.profile?.skills?.join(", ") || "",
                linkedin: updatedUser.profile?.linkedin || "",
                github: updatedUser.profile?.github || "",
                portfolio: updatedUser.profile?.portfolio || ""
            });

            setToast({
                message: "Profile updated successfully.",
                type: "success"
            });
        } catch (error) {
            console.error(
                "UPDATE PROFILE ERROR:",
                error
            );

            setToast({
                message:
                    error.response?.data?.message ||
                    "Failed to update profile.",
                type: "error"
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <main className="profile-page">
                <div className="profile-container">
                    <p className="profile-loading">
                        Loading profile...
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="profile-page">
            <div className="profile-container">

                <div className="profile-header">
                    <p className="profile-label">
                        MY PROFILE
                    </p>

                    <h1>Profile Settings</h1>

                    <p>
                        Keep your personal and professional
                        information up to date.
                    </p>
                </div>

                <form
                    className="profile-form"
                    onSubmit={handleSubmit}
                >
                    <section className="profile-section">
                        <div className="profile-section-header">
                            <h2>Personal Information</h2>

                            <p>
                                Basic information about you.
                            </p>
                        </div>

                        <div className="profile-grid">
                            <div className="profile-field">
                                <label htmlFor="name">
                                    Full Name
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={profile.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="email">
                                    Email
                                </label>

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={profile.email}
                                    disabled
                                />

                                <small>
                                    Email cannot be changed here.
                                </small>
                            </div>

                            <div className="profile-field">
                                <label htmlFor="phone">
                                    Phone
                                </label>

                                <input
                                    id="phone"
                                    name="phone"
                                    type="text"
                                    value={profile.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="location">
                                    Location
                                </label>

                                <input
                                    id="location"
                                    name="location"
                                    type="text"
                                    value={profile.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Chennai"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="profile-section">
                        <div className="profile-section-header">
                            <h2>
                                Professional Information
                            </h2>

                            <p>
                                Tell recruiters about your
                                professional background.
                            </p>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="headline">
                                Professional Headline
                            </label>

                            <input
                                id="headline"
                                name="headline"
                                type="text"
                                value={profile.headline}
                                onChange={handleChange}
                                placeholder="e.g. MERN Stack Developer"
                            />
                        </div>

                        <div className="profile-field">
                            <label htmlFor="bio">
                                Bio
                            </label>

                            <textarea
                                id="bio"
                                name="bio"
                                value={profile.bio}
                                onChange={handleChange}
                                rows="5"
                                placeholder="Tell recruiters about yourself..."
                            />
                        </div>

                        <div className="profile-field">
                            <label htmlFor="skills">
                                Skills
                            </label>

                            <input
                                id="skills"
                                name="skills"
                                type="text"
                                value={profile.skills}
                                onChange={handleChange}
                                placeholder="JavaScript, React, Node.js, MongoDB"
                            />

                            <small>
                                Separate skills with commas.
                            </small>
                        </div>
                    </section>

                    <section className="profile-section">
                        <div className="profile-section-header">
                            <h2>Online Profiles</h2>

                            <p>
                                Add links to your professional
                                profiles.
                            </p>
                        </div>

                        <div className="profile-grid">
                            <div className="profile-field">
                                <label htmlFor="linkedin">
                                    LinkedIn
                                </label>

                                <input
                                    id="linkedin"
                                    name="linkedin"
                                    type="url"
                                    value={profile.linkedin}
                                    onChange={handleChange}
                                    placeholder="https://linkedin.com/in/username"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="github">
                                    GitHub
                                </label>

                                <input
                                    id="github"
                                    name="github"
                                    type="url"
                                    value={profile.github}
                                    onChange={handleChange}
                                    placeholder="https://github.com/username"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="portfolio">
                                    Portfolio
                                </label>

                                <input
                                    id="portfolio"
                                    name="portfolio"
                                    type="url"
                                    value={profile.portfolio}
                                    onChange={handleChange}
                                    placeholder="https://yourportfolio.com"
                                />
                            </div>
                        </div>
                    </section>

                    <div className="profile-form-actions">
                        <button
                            type="submit"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Profile"}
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

export default Profile;
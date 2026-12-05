import { useState, useEffect } from "react";
import { FaBuilding, FaUserTie, FaEnvelope, FaSave } from "react-icons/fa";

import RecruiterSidebar from "./components/RecruiterSidebar";
import RecruiterTopbar from "./components/RecruiterTopbar";
import api from "../../api/api";
import { useToast } from "../../context/ToastContext";
import "./styles/Recruiter.css";

function Profile() {
    const [collapsed, setCollapsed] = useState(false);
    const [saving, setSaving] = useState(false);
    const { toast } = useToast();

    const recruiterStorage = JSON.parse(localStorage.getItem("recruiter")) || {};

    const [profile, setProfile] = useState({
        company_name: recruiterStorage.company_name || "",
        recruiter_name: recruiterStorage.recruiter_name || "",
        designation: recruiterStorage.designation || "",
        email: recruiterStorage.email || ""
    });

    useEffect(() => {
        if (recruiterStorage?.id) {
            fetchProfile();
        }
    }, [recruiterStorage?.id]);

    const fetchProfile = async () => {
        try {
            const res = await api.get(`/recruiter/profile/${recruiterStorage.id}`);
            if (res.data) {
                setProfile({
                    company_name: res.data.company_name,
                    recruiter_name: res.data.recruiter_name,
                    designation: res.data.designation,
                    email: res.data.email
                });
            }
        } catch (err) {
            console.error("Failed to load recruiter profile:", err);
        }
    };

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await api.put(`/recruiter/profile/${recruiterStorage.id}`, {
                company_name: profile.company_name,
                recruiter_name: profile.recruiter_name,
                designation: profile.designation
            });

            // Update localStorage
            const updated = {
                ...recruiterStorage,
                company_name: res.data.company_name,
                recruiter_name: res.data.recruiter_name,
                designation: res.data.designation
            };
            localStorage.setItem("recruiter", JSON.stringify(updated));

            toast.success("Company profile updated successfully!");
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="recruiter-layout">
            <RecruiterSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <div
                className="recruiter-content"
                style={{
                    marginLeft: collapsed ? "76px" : "248px"
                }}
            >
                <RecruiterTopbar />

                <div style={{ marginTop: "25px", marginBottom: "25px" }}>
                    <h1 style={{ margin: 0, fontSize: "28px", color: "#111D35" }}>
                        Company & Recruiter Profile
                    </h1>
                    <p style={{ margin: "4px 0 0", color: "#64748B", fontSize: "14px" }}>
                        Manage company representation and contact information for candidate communications.
                    </p>
                </div>

                <div className="recruiter-panel" style={{ maxWidth: "700px" }}>
                    <h3>Profile Information</h3>

                    <form onSubmit={handleSave}>
                        <div className="recruiter-form-grid">
                            <div className="recruiter-form-group full-width">
                                <label>Company Name</label>
                                <input
                                    type="text"
                                    name="company_name"
                                    value={profile.company_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="recruiter-form-group">
                                <label>Recruiter Full Name</label>
                                <input
                                    type="text"
                                    name="recruiter_name"
                                    value={profile.recruiter_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="recruiter-form-group">
                                <label>Official Designation</label>
                                <input
                                    type="text"
                                    name="designation"
                                    value={profile.designation}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="recruiter-form-group full-width">
                                <label>Official Email (Read-Only)</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profile.email}
                                    readOnly
                                    style={{ background: "#F1F5F9", color: "#64748B" }}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="recruiter-btn"
                            disabled={saving}
                            style={{ marginTop: "20px" }}
                        >
                            <FaSave /> {saving ? "Saving Changes..." : "Save Profile Changes"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Profile;

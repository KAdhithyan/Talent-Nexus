import { useEffect, useState } from "react";
import { FaMagic } from "react-icons/fa";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import ProfileCard from "./components/ProfileCard";
import PersonalInfo from "./components/PersonalInfo";
import Education from "./components/Education";
import Professional from "./components/Professional";
import SocialLinks from "./components/SocialLinks";
import ResumeReviewModal from "./components/ResumeReviewModal";

import api from "../../api/api";
import { useToast } from "../../context/ToastContext";

import "./styles/Profile.css";

function Profile() {

    const [collapsed, setCollapsed] = useState(false);
    const [hasResume, setHasResume] = useState(false);
    const [reviewComparison, setReviewComparison] = useState([]);
    const [isReviewOpen, setIsReviewOpen] = useState(false);
    const [loadingReview, setLoadingReview] = useState(false);
    const { toast } = useToast();

    const student =
        JSON.parse(localStorage.getItem("student")) || {};

    const [profile, setProfile] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        college: "",
        degree: "",
        branch: "",
        cgpa: "",
        graduation_year: "",
        skills: "",
        about: "",
        linkedin: "",
        github: "",
        portfolio: ""
    });

    useEffect(() => {
        if (student?.id) {
            fetchProfile();
            checkResumeStatus();
        }
    }, [student?.id]);

    const fetchProfile = async () => {
        try {
            const res = await api.get(
                `/student/profile/${student.id}`
            );
            setProfile(res.data);
        } catch (err) {
            console.error("Failed to fetch profile:", err);
        }
    };

    const checkResumeStatus = async () => {
        try {
            const res = await api.get(`/resume/${student.id}`);
            if (res.data && res.data.resume_file) {
                setHasResume(true);
            }
        } catch (err) {
            console.error("Resume check error:", err);
        }
    };

    const handleSyncFromResume = async () => {
        try {
            setLoadingReview(true);
            const res = await api.get(`/resume/parse/${student.id}`);
            if (res.data && res.data.comparison) {
                setReviewComparison(res.data.comparison);
                setIsReviewOpen(true);
            }
        } catch (err) {
            console.error("Failed to parse resume for profile sync:", err);
            toast.error(err.response?.data?.detail || "Could not parse resume at this time.");
        } finally {
            setLoadingReview(false);
        }
    };

    const saveProfile = async () => {
        try {
            await api.put(
                `/student/profile/${student.id}`,
                profile
            );

            // Update cached name in localStorage
            const stored = JSON.parse(localStorage.getItem("student")) || {};
            stored.first_name = profile.first_name;
            stored.last_name = profile.last_name;
            localStorage.setItem("student", JSON.stringify(stored));

            toast.success("Profile Updated Successfully!");
        } catch (err) {
            console.error("Failed to save profile:", err);
            toast.error(err.response?.data?.detail || "Failed to update profile.");
        }
    };

    return (
        <div className="profile-page">
            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />

            <div
                className={`profile-content ${
                    collapsed ? "collapsed" : ""
                }`}
            >
                <Topbar title="My Profile" />

                <div className="tn-page-header">
                    <div>
                        <h1>My Profile</h1>
                        <p>Keep your academic, technical skills, and portfolio links up to date.</p>
                    </div>
                </div>

                <div className="profile-container" style={{ marginTop: 0 }}>
                    <ProfileCard
                        profile={profile}
                    />

                    <div className="profile-right">
                        {/* Auto-fill from resume banner if resume uploaded */}
                        {hasResume && (
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "16px",
                                flexWrap: "wrap",
                                background: "#EFEEFF",
                                border: "1px solid #C7D2FE",
                                borderRadius: "12px",
                                padding: "16px 20px"
                            }}>
                                <div>
                                    <h4 style={{ margin: 0, color: "#111D35", fontSize: "14px", fontWeight: "700" }}>
                                        Resume Auto-Fill Available
                                    </h4>
                                    <p style={{ margin: "4px 0 0", color: "#68758B", fontSize: "12.5px" }}>
                                        Sync extracted details from your uploaded resume into your profile without overwriting manual edits.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleSyncFromResume}
                                    disabled={loadingReview}
                                    style={{
                                        background: "#4F46E5",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "8px",
                                        padding: "8px 16px",
                                        fontSize: "13px",
                                        fontWeight: "600",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px"
                                    }}
                                >
                                    <FaMagic /> {loadingReview ? "Analyzing..." : "Auto-Fill from Resume"}
                                </button>
                            </div>
                        )}

                        <PersonalInfo
                            profile={profile}
                            setProfile={setProfile}
                        />

                        <Education
                            profile={profile}
                            setProfile={setProfile}
                        />

                        <Professional
                            profile={profile}
                            setProfile={setProfile}
                        />

                        <SocialLinks
                            profile={profile}
                            setProfile={setProfile}
                        />

                        <button
                            className="save-btn"
                            onClick={saveProfile}
                        >
                            Save Changes
                        </button>
                    </div>
                </div>

                {/* Resume Parsing Review Modal */}
                <ResumeReviewModal
                    isOpen={isReviewOpen}
                    onClose={() => setIsReviewOpen(false)}
                    comparisonData={reviewComparison}
                    studentId={student.id}
                    onSuccess={(updatedStudent) => {
                        fetchProfile();
                    }}
                />
            </div>
        </div>
    );
}

export default Profile;
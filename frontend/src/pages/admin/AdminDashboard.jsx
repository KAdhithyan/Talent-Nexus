import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaUserGraduate, FaBuilding, FaBriefcase, FaFileAlt, FaCheck, FaTimes, FaShieldAlt } from "react-icons/fa";
import api from "../../api/api";
import { useToast } from "../../context/ToastContext";
import "../student/styles/Cards.css";

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [recruiters, setRecruiters] = useState([]);
    const [students, setStudents] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("recruiters");
    const { toast, confirm } = useToast();

    useEffect(() => {
        loadAdminData();
    }, []);

    const loadAdminData = async () => {
        try {
            setLoading(true);
            const [statsRes, recRes, stuRes, jobsRes] = await Promise.all([
                api.get("/admin/stats"),
                api.get("/admin/recruiters"),
                api.get("/admin/students"),
                api.get("/admin/jobs")
            ]);
            setStats(statsRes.data);
            setRecruiters(recRes.data);
            setStudents(stuRes.data);
            setJobs(jobsRes.data);
        } catch (err) {
            console.error("Admin data load error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateRecruiterStatus = async (recId, status) => {
        try {
            await api.put(`/admin/recruiters/${recId}/status?status=${status}`);
            toast.success(`Recruiter status updated to ${status}`);
            loadAdminData();
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const handleDeleteStudent = async (stuId) => {
        const confirmed = await confirm({
            title: "Remove Student Account",
            message: "Are you sure you want to remove this student account? This action cannot be undone.",
            confirmText: "Remove Account",
            danger: true
        });
        if (!confirmed) return;
        try {
            await api.delete(`/admin/students/${stuId}`);
            toast.success("Student account removed.");
            loadAdminData();
        } catch (err) {
            toast.error("Failed to delete student.");
        }
    };

    const handleDeleteJob = async (jobId) => {
        const confirmed = await confirm({
            title: "Remove Job Posting",
            message: "Are you sure you want to remove this job posting from the platform?",
            confirmText: "Remove Job",
            danger: true
        });
        if (!confirmed) return;
        try {
            await api.delete(`/admin/jobs/${jobId}`);
            toast.success("Job posting removed.");
            loadAdminData();
        } catch (err) {
            toast.error("Failed to delete job.");
        }
    };

    return (
        <div style={{ padding: "28px 32px 48px", background: "#F7F9FC", minHeight: "100vh" }}>
            <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", marginBottom: "28px" }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: "26px", letterSpacing: "-0.025em", color: "#111D35", display: "flex", alignItems: "center", gap: "10px" }}>
                        <FaShieldAlt style={{ color: "#4F46E5" }} />
                        TalentNexus Platform Administration
                    </h1>
                    <p style={{ margin: "5px 0 0", color: "#68758B", fontSize: "14.5px" }}>
                        High-level governance, verification, and moderation controls.
                    </p>
                </div>
                <Link
                    to="/"
                    className="tn-btn-secondary"
                >
                    Back to Home
                </Link>
            </div>

            {/* KPI Cards */}
            {stats && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))", gap: "16px", marginBottom: "24px" }}>
                    <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E5E9F0" }}>
                        <div style={{ color: "#68758B", fontSize: "13px", fontWeight: "600" }}>Total Candidates</div>
                        <div style={{ fontSize: "28px", fontWeight: "700", color: "#4F46E5", marginTop: "6px" }}>{stats.total_students}</div>
                    </div>
                    <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E5E9F0" }}>
                        <div style={{ color: "#68758B", fontSize: "13px", fontWeight: "600" }}>Partner Companies</div>
                        <div style={{ fontSize: "28px", fontWeight: "700", color: "#13795B", marginTop: "6px" }}>{stats.total_companies}</div>
                    </div>
                    <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E5E9F0" }}>
                        <div style={{ color: "#68758B", fontSize: "13px", fontWeight: "600" }}>Recruiter Accounts</div>
                        <div style={{ fontSize: "28px", fontWeight: "700", color: "#6366F1", marginTop: "6px" }}>{stats.total_recruiters}</div>
                    </div>
                    <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E5E9F0" }}>
                        <div style={{ color: "#68758B", fontSize: "13px", fontWeight: "600" }}>Active Job Postings</div>
                        <div style={{ fontSize: "28px", fontWeight: "700", color: "#D97706", marginTop: "6px" }}>{stats.total_jobs}</div>
                    </div>
                    <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E5E9F0" }}>
                        <div style={{ color: "#68758B", fontSize: "13px", fontWeight: "600" }}>Applications Submitted</div>
                        <div style={{ fontSize: "28px", fontWeight: "700", color: "#111D35", marginTop: "6px" }}>{stats.total_applications}</div>
                    </div>
                    <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E5E9F0" }}>
                        <div style={{ color: "#68758B", fontSize: "13px", fontWeight: "600" }}>Pending Approvals</div>
                        <div style={{ fontSize: "28px", fontWeight: "700", color: stats.pending_recruiters > 0 ? "#DC2626" : "#13795B", marginTop: "6px" }}>
                            {stats.pending_recruiters}
                        </div>
                    </div>
                </div>
            )}

            {/* Moderation Panels */}
            <div style={{ background: "white", borderRadius: "12px", border: "1px solid #E5E9F0", padding: "24px", overflowX: "auto" }}>
                <div style={{ display: "flex", gap: "10px", marginBottom: "20px", borderBottom: "1px solid #E2E8F0", paddingBottom: "12px" }}>
                    <button
                        style={{
                            padding: "8px 16px",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: "600",
                            cursor: "pointer",
                            background: activeTab === "recruiters" ? "#4F46E5" : "#F7F9FC",
                            color: activeTab === "recruiters" ? "white" : "#475569"
                        }}
                        onClick={() => setActiveTab("recruiters")}
                    >
                        Recruiter Verifications ({recruiters.length})
                    </button>
                    <button
                        style={{
                            padding: "8px 16px",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: "600",
                            cursor: "pointer",
                            background: activeTab === "students" ? "#4F46E5" : "#F7F9FC",
                            color: activeTab === "students" ? "white" : "#475569"
                        }}
                        onClick={() => setActiveTab("students")}
                    >
                        Candidates Directory ({students.length})
                    </button>
                    <button
                        style={{
                            padding: "8px 16px",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: "600",
                            cursor: "pointer",
                            background: activeTab === "jobs" ? "#4F46E5" : "#F7F9FC",
                            color: activeTab === "jobs" ? "white" : "#475569"
                        }}
                        onClick={() => setActiveTab("jobs")}
                    >
                        Job Listings Moderation ({jobs.length})
                    </button>
                </div>

                {loading ? (
                    <p style={{ color: "#64748B" }}>Loading platform directory...</p>
                ) : activeTab === "recruiters" ? (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#F8FAFC", textAlign: "left", fontSize: "13px", color: "#64748B" }}>
                                <th style={{ padding: "12px" }}>Company</th>
                                <th style={{ padding: "12px" }}>Recruiter Name</th>
                                <th style={{ padding: "12px" }}>Designation</th>
                                <th style={{ padding: "12px" }}>Email</th>
                                <th style={{ padding: "12px" }}>Status</th>
                                <th style={{ padding: "12px" }}>Verification Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recruiters.map((r) => (
                                <tr key={r.id} style={{ borderBottom: "1px solid #F7F9FC", fontSize: "13.5px" }}>
                                    <td style={{ padding: "12px", fontWeight: "700" }}>{r.company_name}</td>
                                    <td style={{ padding: "12px" }}>{r.recruiter_name}</td>
                                    <td style={{ padding: "12px" }}>{r.designation}</td>
                                    <td style={{ padding: "12px" }}>{r.email}</td>
                                    <td style={{ padding: "12px" }}>
                                        <span style={{
                                            background: r.status === "Approved" ? "#D1FAE5" : r.status === "Pending" ? "#FEF3C7" : "#FEE2E2",
                                            color: r.status === "Approved" ? "#065F46" : r.status === "Pending" ? "#92400E" : "#B91C1C",
                                            padding: "3px 8px",
                                            borderRadius: "12px",
                                            fontSize: "11px",
                                            fontWeight: "700"
                                        }}>
                                            {r.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: "12px", display: "flex", gap: "8px" }}>
                                        {r.status !== "Approved" && (
                                            <button
                                                style={{ background: "#059669", color: "white", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}
                                                onClick={() => handleUpdateRecruiterStatus(r.id, "Approved")}
                                            >
                                                <FaCheck /> Approve
                                            </button>
                                        )}
                                        {r.status !== "Rejected" && (
                                            <button
                                                style={{ background: "#DC2626", color: "white", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}
                                                onClick={() => handleUpdateRecruiterStatus(r.id, "Rejected")}
                                            >
                                                <FaTimes /> Reject
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : activeTab === "students" ? (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#F8FAFC", textAlign: "left", fontSize: "13px", color: "#64748B" }}>
                                <th style={{ padding: "12px" }}>Student Name</th>
                                <th style={{ padding: "12px" }}>Email</th>
                                <th style={{ padding: "12px" }}>College</th>
                                <th style={{ padding: "12px" }}>Degree & Branch</th>
                                <th style={{ padding: "12px" }}>Resume</th>
                                <th style={{ padding: "12px" }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((s) => (
                                <tr key={s.id} style={{ borderBottom: "1px solid #F7F9FC", fontSize: "13.5px" }}>
                                    <td style={{ padding: "12px", fontWeight: "600" }}>{s.first_name} {s.last_name}</td>
                                    <td style={{ padding: "12px" }}>{s.email}</td>
                                    <td style={{ padding: "12px" }}>{s.college || "—"}</td>
                                    <td style={{ padding: "12px" }}>{s.degree || "—"} {s.branch ? `(${s.branch})` : ""}</td>
                                    <td style={{ padding: "12px" }}>{s.resume_file ? "Uploaded" : "None"}</td>
                                    <td style={{ padding: "12px" }}>
                                        <button
                                            style={{ background: "transparent", color: "#DC2626", border: "1px solid #FCA5A5", padding: "4px 8px", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}
                                            onClick={() => handleDeleteStudent(s.id)}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#F8FAFC", textAlign: "left", fontSize: "13px", color: "#64748B" }}>
                                <th style={{ padding: "12px" }}>Job Title</th>
                                <th style={{ padding: "12px" }}>Company</th>
                                <th style={{ padding: "12px" }}>Location</th>
                                <th style={{ padding: "12px" }}>Type</th>
                                <th style={{ padding: "12px" }}>Status</th>
                                <th style={{ padding: "12px" }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map((j) => (
                                <tr key={j.id} style={{ borderBottom: "1px solid #F7F9FC", fontSize: "13.5px" }}>
                                    <td style={{ padding: "12px", fontWeight: "600" }}>{j.job_title}</td>
                                    <td style={{ padding: "12px" }}>{j.company_name}</td>
                                    <td style={{ padding: "12px" }}>{j.location}</td>
                                    <td style={{ padding: "12px" }}>{j.employment_type}</td>
                                    <td style={{ padding: "12px" }}>{j.status}</td>
                                    <td style={{ padding: "12px" }}>
                                        <button
                                            style={{ background: "transparent", color: "#DC2626", border: "1px solid #FCA5A5", padding: "4px 8px", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}
                                            onClick={() => handleDeleteJob(j.id)}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            </div>
        </div>
    );
}

export default AdminDashboard;

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaBriefcase, FaUsers, FaUserCheck, FaClock, FaPlus } from "react-icons/fa";

import RecruiterSidebar from "./components/RecruiterSidebar";
import RecruiterTopbar from "./components/RecruiterTopbar";
import api from "../../api/api";
import "./styles/Recruiter.css";

function Dashboard() {
    const [collapsed, setCollapsed] = useState(false);
    const [stats, setStats] = useState({
        active_jobs: 0,
        total_applicants: 0,
        shortlisted: 0,
        pending_reviews: 0
    });
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const recruiter = JSON.parse(localStorage.getItem("recruiter")) || {};

    useEffect(() => {
        if (recruiter?.id) {
            loadDashboardData();
        }
    }, [recruiter?.id]);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, jobsRes] = await Promise.all([
                api.get(`/recruiter/stats/${recruiter.id}`),
                api.get(`/recruiter/jobs/${recruiter.id}`)
            ]);
            setStats(statsRes.data);
            setJobs(jobsRes.data);
        } catch (err) {
            console.error("Recruiter dashboard fetch error:", err);
        } finally {
            setLoading(false);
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

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "25px", marginBottom: "25px" }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: "28px", color: "#111D35" }}>
                            Welcome back, {recruiter.recruiter_name || "Recruiter"} 👋
                        </h1>
                        <p style={{ margin: "4px 0 0", color: "#64748B", fontSize: "14px" }}>
                            {recruiter.company_name} Talent Acquisition Dashboard
                        </p>
                    </div>

                    <Link to="/recruiter/jobpost" className="recruiter-btn" style={{ textDecoration: "none" }}>
                        <FaPlus /> Publish New Job
                    </Link>
                </div>

                {/* Key Metrics */}
                <div className="recruiter-stats-grid">
                    <div className="recruiter-stat-card" style={{ borderLeftColor: "#4F46E5" }}>
                        <h4>Active Job Postings</h4>
                        <p>{stats.active_jobs}</p>
                    </div>

                    <div className="recruiter-stat-card" style={{ borderLeftColor: "#059669" }}>
                        <h4>Total Applicants</h4>
                        <p>{stats.total_applicants}</p>
                    </div>

                    <div className="recruiter-stat-card" style={{ borderLeftColor: "#10B981" }}>
                        <h4>Shortlisted Candidates</h4>
                        <p>{stats.shortlisted}</p>
                    </div>

                    <div className="recruiter-stat-card" style={{ borderLeftColor: "#F59E0B" }}>
                        <h4>Pending Reviews</h4>
                        <p>{stats.pending_reviews}</p>
                    </div>
                </div>

                {/* Recent Jobs Panel */}
                <div className="recruiter-panel">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                        <h3 style={{ margin: 0 }}>Your Published Opportunities</h3>
                        <Link to="/recruiter/jobpost" style={{ color: "#4F46E5", fontWeight: "600", fontSize: "13.5px", textDecoration: "none" }}>
                            View All Jobs →
                        </Link>
                    </div>

                    {loading ? (
                        <p style={{ color: "#64748B" }}>Loading your active jobs...</p>
                    ) : jobs.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "30px", background: "#F8FAFC", borderRadius: "12px" }}>
                            <p style={{ color: "#64748B", margin: 0 }}>No active jobs posted yet.</p>
                            <Link to="/recruiter/jobpost" className="recruiter-btn" style={{ marginTop: "12px", textDecoration: "none" }}>
                                Post Your First Job
                            </Link>
                        </div>
                    ) : (
                        <table className="recruiter-table">
                            <thead>
                                <tr>
                                    <th>Job Title</th>
                                    <th>Location</th>
                                    <th>Employment Type</th>
                                    <th>Compensation</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.slice(0, 5).map((job) => (
                                    <tr key={job.id}>
                                        <td style={{ fontWeight: "600" }}>{job.job_title}</td>
                                        <td>{job.location}</td>
                                        <td>{job.employment_type}</td>
                                        <td>{job.salary || "Not specified"}</td>
                                        <td>
                                            <span style={{
                                                background: job.status === "Active" ? "#D1FAE5" : "#F1F5F9",
                                                color: job.status === "Active" ? "#065F46" : "#64748B",
                                                padding: "3px 8px",
                                                borderRadius: "12px",
                                                fontSize: "11px",
                                                fontWeight: "700"
                                            }}>
                                                {job.status}
                                            </span>
                                        </td>
                                        <td>
                                            <Link
                                                to={`/recruiter/candidates?jobId=${job.id}`}
                                                style={{
                                                    color: "#4F46E5",
                                                    fontWeight: "600",
                                                    fontSize: "12.5px",
                                                    textDecoration: "none"
                                                }}
                                            >
                                                Review Applicants
                                            </Link>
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

export default Dashboard;

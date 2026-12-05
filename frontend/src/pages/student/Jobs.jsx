import { useState, useEffect } from "react";
import {
    FaSearch,
    FaMapMarkerAlt,
    FaMoneyBillWave,
    FaBriefcase,
    FaClock,
    FaTimes,
    FaCheck,
    FaMagic,
    FaBuilding
} from "react-icons/fa";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import api from "../../api/api";
import { useToast } from "../../context/ToastContext";
import "./styles/Jobs.css";

function Jobs() {
    const [collapsed, setCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState("browse"); // "browse" | "applications"
    const { toast, confirm } = useToast();

    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchTitle, setSearchTitle] = useState("");
    const [locationFilter, setLocationFilter] = useState("");
    const [skillsFilter, setSkillsFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");

    // Modal
    const [selectedJob, setSelectedJob] = useState(null);
    const [applying, setApplying] = useState(false);

    const student = JSON.parse(localStorage.getItem("student")) || {};

    useEffect(() => {
        if (student?.id) {
            if (activeTab === "browse") {
                fetchJobs();
            } else {
                fetchApplications();
            }
        }
    }, [activeTab, student?.id]);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const params = {
                student_id: student.id,
                title: searchTitle || undefined,
                location: locationFilter || undefined,
                skills: skillsFilter || undefined,
                employment_type: typeFilter !== "All" ? typeFilter : undefined
            };
            const res = await api.get("/jobs", { params });
            setJobs(res.data);
        } catch (err) {
            console.error("Failed to load jobs:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/jobs/my-applications/${student.id}`);
            setApplications(res.data);
        } catch (err) {
            console.error("Failed to load applications:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (jobId) => {
        try {
            setApplying(true);
            const res = await api.post(`/jobs/apply/${jobId}?student_id=${student.id}`);
            toast.success(res.data.message || "Application submitted successfully!");
            // Refresh jobs
            fetchJobs();
            if (selectedJob && selectedJob.id === jobId) {
                setSelectedJob(null);
            }
        } catch (err) {
            toast.error(err.response?.data?.detail || "Application submission failed.");
        } finally {
            setApplying(false);
        }
    };

    const handleWithdraw = async (appId) => {
        const ok = await confirm({
            title: "Withdraw Application",
            message: "Are you sure you want to withdraw this job application? This action cannot be undone.",
            confirmText: "Withdraw",
            danger: true
        });

        if (!ok) return;

        try {
            const res = await api.delete(`/jobs/application/${appId}?student_id=${student.id}`);
            toast.success(res.data.message || "Application withdrawn.");
            fetchApplications();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to withdraw application.");
        }
    };

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        fetchJobs();
    };

    const handleResetFilters = () => {
        setSearchTitle("");
        setLocationFilter("");
        setSkillsFilter("");
        setTypeFilter("All");
        // Trigger fetch with cleared filters
        setTimeout(fetchJobs, 50);
    };

    return (
        <div style={{ display: "flex" }}>
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <div
                className="jobs-container"
                style={{
                    marginLeft: collapsed ? "76px" : "248px",
                    width: `calc(100% - ${collapsed ? "76px" : "248px"})`
                }}
            >
                <Topbar />

                <div className="jobs-header">
                    <h1>Opportunities & Applications</h1>
                    <p>Discover career matches curated by AI algorithms and track application progress.</p>
                </div>

                {/* Tabs */}
                <div className="jobs-tabs">
                    <button
                        className={`jobs-tab-btn ${activeTab === "browse" ? "active" : ""}`}
                        onClick={() => setActiveTab("browse")}
                    >
                        Explore Opportunities ({jobs.length})
                    </button>
                    <button
                        className={`jobs-tab-btn ${activeTab === "applications" ? "active" : ""}`}
                        onClick={() => setActiveTab("applications")}
                    >
                        My Applications ({applications.length})
                    </button>
                </div>

                {activeTab === "browse" ? (
                    <>
                        {/* Search & Filter Bar */}
                        <form className="jobs-filter-bar" onSubmit={handleFilterSubmit}>
                            <input
                                type="text"
                                placeholder="Search by job title or keyword..."
                                value={searchTitle}
                                onChange={(e) => setSearchTitle(e.target.value)}
                            />

                            <input
                                type="text"
                                placeholder="Location (e.g. Bangalore, Remote)"
                                value={locationFilter}
                                onChange={(e) => setLocationFilter(e.target.value)}
                            />

                            <input
                                type="text"
                                placeholder="Filter by skills (e.g. React, Python)"
                                value={skillsFilter}
                                onChange={(e) => setSkillsFilter(e.target.value)}
                            />

                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                            >
                                <option value="All">All Types</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                                <option value="Internship">Internship</option>
                            </select>

                            <button type="submit" className="job-apply-btn" style={{ padding: "10px 16px" }}>
                                <FaSearch /> Search
                            </button>
                        </form>

                        {/* Job Cards Grid */}
                        {loading ? (
                            <div style={{ textAlign: "center", padding: "60px", color: "#64748B" }}>
                                <p>Loading matching job opportunities...</p>
                            </div>
                        ) : jobs.length === 0 ? (
                            <div style={{
                                background: "white",
                                borderRadius: "16px",
                                padding: "40px",
                                textAlign: "center"
                            }}>
                                <h3>No job opportunities match your filters.</h3>
                                <p style={{ color: "#64748B" }}>Try broadening your search keywords or resetting filters.</p>
                                <button className="filter-reset-btn" onClick={handleResetFilters} style={{ marginTop: "10px" }}>
                                    Reset Filters
                                </button>
                            </div>
                        ) : (
                            <div className="jobs-grid">
                                {jobs.map((job) => {
                                    const skillsList = job.required_skills
                                        ? job.required_skills.split(",").map(s => s.trim())
                                        : [];

                                    return (
                                        <div key={job.id} className="job-card">
                                            <div>
                                                <div className="job-card-header">
                                                    <div>
                                                        <h3 className="job-card-title">{job.job_title}</h3>
                                                        <div className="job-card-company">
                                                            <FaBuilding style={{ marginRight: "6px" }} />
                                                            {job.company_name}
                                                        </div>
                                                    </div>

                                                    {job.match_score !== null && (
                                                        <span className={`match-badge ${job.match_score >= 80 ? "high" : ""}`}>
                                                            <FaMagic style={{ marginRight: "4px" }} />
                                                            {job.match_score}% Match
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="job-meta-row">
                                                    <span className="job-meta-item">
                                                        <FaMapMarkerAlt /> {job.location}
                                                    </span>
                                                    {job.salary && (
                                                        <span className="job-meta-item">
                                                            <FaMoneyBillWave /> {job.salary}
                                                        </span>
                                                    )}
                                                    <span className="job-meta-item">
                                                        <FaBriefcase /> {job.employment_type}
                                                    </span>
                                                    {job.application_deadline && (
                                                        <span className="job-meta-item">
                                                            <FaClock /> Apply by {job.application_deadline}
                                                        </span>
                                                    )}
                                                </div>

                                                <p style={{
                                                    fontSize: "13.5px",
                                                    color: "#475569",
                                                    margin: "10px 0",
                                                    display: "-webkit-box",
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: "vertical",
                                                    overflow: "hidden"
                                                }}>
                                                    {job.description}
                                                </p>

                                                <div className="job-skills-chips">
                                                    {skillsList.slice(0, 4).map((skill, idx) => (
                                                        <span key={idx} className="skill-chip">
                                                            {skill}
                                                        </span>
                                                    ))}
                                                    {skillsList.length > 4 && (
                                                        <span className="skill-chip" style={{ background: "#E2E8F0" }}>
                                                            +{skillsList.length - 4}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="job-card-footer">
                                                <button
                                                    className="job-view-btn"
                                                    onClick={() => setSelectedJob(job)}
                                                >
                                                    View Details
                                                </button>

                                                {job.has_applied ? (
                                                    <button className="job-apply-btn applied" disabled>
                                                        <FaCheck /> Applied
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="job-apply-btn"
                                                        onClick={() => handleApply(job.id)}
                                                    >
                                                        Apply Now
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                ) : (
                    /* My Applications Tab */
                    <div className="applications-table-card">
                        {loading ? (
                            <p style={{ textAlign: "center", padding: "30px", color: "#64748B" }}>
                                Loading your submitted applications...
                            </p>
                        ) : applications.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "40px" }}>
                                <h3>No job applications submitted yet.</h3>
                                <p style={{ color: "#64748B" }}>Browse available opportunities and apply to roles matching your profile.</p>
                                <button
                                    className="job-apply-btn"
                                    onClick={() => setActiveTab("browse")}
                                    style={{ marginTop: "12px" }}
                                >
                                    Browse Jobs
                                </button>
                            </div>
                        ) : (
                            <table className="app-table">
                                <thead>
                                    <tr>
                                        <th>Job Title</th>
                                        <th>Company</th>
                                        <th>Location</th>
                                        <th>Compensation</th>
                                        <th>Date Applied</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applications.map((app) => (
                                        <tr key={app.id}>
                                            <td style={{ fontWeight: "600" }}>{app.job_title}</td>
                                            <td>{app.company_name}</td>
                                            <td>{app.location}</td>
                                            <td>{app.salary || "Not specified"}</td>
                                            <td>{app.applied_at}</td>
                                            <td>
                                                <span className={`app-status-badge ${app.application_status}`}>
                                                    {app.application_status}
                                                </span>
                                            </td>
                                            <td>
                                                {app.application_status === "Applied" && (
                                                    <button
                                                        className="withdraw-btn"
                                                        onClick={() => handleWithdraw(app.id)}
                                                    >
                                                        Withdraw
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Job Detail Modal */}
                {selectedJob && (
                    <div className="job-modal-overlay">
                        <div className="job-modal-container">
                            <div className="job-modal-header">
                                <div>
                                    <h2 style={{ margin: 0, fontSize: "20px", color: "#0F172A" }}>
                                        {selectedJob.job_title}
                                    </h2>
                                    <p style={{ margin: "4px 0 0", color: "#4F46E5", fontWeight: "600" }}>
                                        {selectedJob.company_name} • {selectedJob.location}
                                    </p>
                                </div>
                                <button
                                    style={{ background: "transparent", border: "none", fontSize: "20px", cursor: "pointer", color: "#94A3B8" }}
                                    onClick={() => setSelectedJob(null)}
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            <div className="job-modal-body">
                                {selectedJob.match_score !== null && (
                                    <div style={{
                                        background: "#EFF6FF",
                                        border: "1px solid #BFDBFE",
                                        borderRadius: "10px",
                                        padding: "12px 16px",
                                        marginBottom: "18px",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "12px"
                                    }}>
                                        <FaMagic style={{ color: "#4F46E5", fontSize: "20px" }} />
                                        <div>
                                            <strong style={{ color: "#1E40AF" }}>AI Role Match: {selectedJob.match_score}%</strong>
                                            <p style={{ margin: 0, fontSize: "12.5px", color: "#3B82F6" }}>
                                                Evaluated based on your extracted resume skills and profile credentials.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <h4>Job Description</h4>
                                <p style={{ whiteSpace: "pre-line" }}>{selectedJob.description}</p>

                                <h4 style={{ marginTop: "16px" }}>Required Qualifications & Skills</h4>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "14px" }}>
                                    {selectedJob.required_skills.split(",").map((s, idx) => (
                                        <span key={idx} className="skill-chip" style={{ background: "#EEF2FF", color: "#4F46E5" }}>
                                            {s.trim()}
                                        </span>
                                    ))}
                                </div>

                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "14px", background: "#F8FAFC", padding: "14px", borderRadius: "10px" }}>
                                    <div><strong>Employment Type:</strong> {selectedJob.employment_type}</div>
                                    <div><strong>Compensation:</strong> {selectedJob.salary || "Competitive"}</div>
                                    <div><strong>Experience:</strong> {selectedJob.experience || "Flexible"}</div>
                                    <div><strong>Deadline:</strong> {selectedJob.application_deadline || "Open"}</div>
                                </div>
                            </div>

                            <div className="job-modal-footer">
                                <button
                                    className="filter-reset-btn"
                                    onClick={() => setSelectedJob(null)}
                                >
                                    Close
                                </button>

                                {selectedJob.has_applied ? (
                                    <button className="job-apply-btn applied" disabled>
                                        Already Applied
                                    </button>
                                ) : (
                                    <button
                                        className="job-apply-btn"
                                        disabled={applying}
                                        onClick={() => handleApply(selectedJob.id)}
                                    >
                                        {applying ? "Submitting Application..." : "Confirm & Apply"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Jobs;

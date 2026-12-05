import { useState, useEffect } from "react";
import { FaPlus, FaTrash, FaCheck, FaBuilding } from "react-icons/fa";

import RecruiterSidebar from "./components/RecruiterSidebar";
import RecruiterTopbar from "./components/RecruiterTopbar";
import api from "../../api/api";
import { useToast } from "../../context/ToastContext";
import "./styles/Recruiter.css";

function JobPost() {
    const [collapsed, setCollapsed] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const { toast, confirm } = useToast();

    const recruiter = JSON.parse(localStorage.getItem("recruiter")) || {};

    const [formData, setFormData] = useState({
        job_title: "",
        company_name: recruiter.company_name || "",
        description: "",
        required_skills: "",
        qualification: "B.Tech / B.E in CS / IT",
        experience: "0 - 2 Years",
        location: "Bangalore",
        salary: "₹8,00,000 - ₹14,00,000 PA",
        employment_type: "Full-time",
        application_deadline: "2026-12-31"
    });

    useEffect(() => {
        if (recruiter?.id) {
            fetchJobs();
        }
    }, [recruiter?.id]);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/recruiter/jobs/${recruiter.id}`);
            setJobs(res.data);
        } catch (err) {
            console.error("Failed to load jobs:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const res = await api.post(`/recruiter/jobs/${recruiter.id}`, formData);
            toast.success("Job opportunity published successfully!");
            setShowForm(false);
            setFormData({
                job_title: "",
                company_name: recruiter.company_name || "",
                description: "",
                required_skills: "",
                qualification: "B.Tech / B.E in CS / IT",
                experience: "0 - 2 Years",
                location: "Bangalore",
                salary: "₹8,00,000 - ₹14,00,000 PA",
                employment_type: "Full-time",
                application_deadline: "2026-12-31"
            });
            fetchJobs();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to publish job.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (jobId) => {
        const ok = await confirm({
            title: "Delete Job Listing",
            message: "Are you sure you want to delete this job listing? All applicant links will be cleared.",
            confirmText: "Delete Listing",
            danger: true
        });

        if (!ok) return;

        try {
            await api.delete(`/recruiter/jobs/${recruiter.id}/${jobId}`);
            toast.success("Job listing removed successfully.");
            fetchJobs();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to delete job.");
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
                            Job Opportunities Management
                        </h1>
                        <p style={{ margin: "4px 0 0", color: "#64748B", fontSize: "14px" }}>
                            Publish and configure listings for {recruiter.company_name}
                        </p>
                    </div>

                    <button
                        className="recruiter-btn"
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? "Hide Form" : "+ Create New Listing"}
                    </button>
                </div>

                {/* Create Job Form */}
                {showForm && (
                    <div className="recruiter-panel" style={{ border: "2px solid #93C5FD" }}>
                        <h3 style={{ color: "#1E40AF" }}>Publish New Job Opportunity</h3>

                        <form onSubmit={handleSubmit}>
                            <div className="recruiter-form-grid">
                                <div className="recruiter-form-group">
                                    <label>Job Title *</label>
                                    <input
                                        type="text"
                                        name="job_title"
                                        placeholder="e.g. Senior Frontend Engineer"
                                        value={formData.job_title}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="recruiter-form-group">
                                    <label>Company Name *</label>
                                    <input
                                        type="text"
                                        name="company_name"
                                        value={formData.company_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="recruiter-form-group full-width">
                                    <label>Required Skills (Comma separated) *</label>
                                    <input
                                        type="text"
                                        name="required_skills"
                                        placeholder="e.g. React, TypeScript, Tailwind CSS, REST APIs"
                                        value={formData.required_skills}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="recruiter-form-group">
                                    <label>Location *</label>
                                    <input
                                        type="text"
                                        name="location"
                                        placeholder="e.g. Bangalore (Hybrid), Remote"
                                        value={formData.location}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="recruiter-form-group">
                                    <label>Salary / Compensation</label>
                                    <input
                                        type="text"
                                        name="salary"
                                        placeholder="e.g. ₹12,00,000 - ₹18,00,000 PA"
                                        value={formData.salary}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="recruiter-form-group">
                                    <label>Employment Type</label>
                                    <select
                                        name="employment_type"
                                        value={formData.employment_type}
                                        onChange={handleChange}
                                    >
                                        <option value="Full-time">Full-time</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Internship">Internship</option>
                                        <option value="Contract">Contract</option>
                                    </select>
                                </div>

                                <div className="recruiter-form-group">
                                    <label>Application Deadline</label>
                                    <input
                                        type="date"
                                        name="application_deadline"
                                        value={formData.application_deadline}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="recruiter-form-group full-width">
                                    <label>Job Description *</label>
                                    <textarea
                                        rows="4"
                                        name="description"
                                        placeholder="Provide responsibilities, role expectations, and perks..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
                                <button type="submit" className="recruiter-btn" disabled={submitting}>
                                    {submitting ? "Publishing..." : "Publish Job"}
                                </button>
                                <button
                                    type="button"
                                    className="recruiter-btn secondary"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Published Jobs Table */}
                <div className="recruiter-panel">
                    <h3>Your Active Job Postings ({jobs.length})</h3>

                    {loading ? (
                        <p style={{ color: "#64748B" }}>Loading job listings...</p>
                    ) : jobs.length === 0 ? (
                        <p style={{ color: "#64748B" }}>No jobs created yet. Click "+ Create New Listing" to publish.</p>
                    ) : (
                        <table className="recruiter-table">
                            <thead>
                                <tr>
                                    <th>Job Title</th>
                                    <th>Location</th>
                                    <th>Skills</th>
                                    <th>Type</th>
                                    <th>Compensation</th>
                                    <th>Deadline</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map((job) => (
                                    <tr key={job.id}>
                                        <td style={{ fontWeight: "700" }}>{job.job_title}</td>
                                        <td>{job.location}</td>
                                        <td>
                                            <span style={{ fontSize: "12px", color: "#475569" }}>
                                                {job.required_skills}
                                            </span>
                                        </td>
                                        <td>{job.employment_type}</td>
                                        <td>{job.salary || "—"}</td>
                                        <td>{job.application_deadline || "Open"}</td>
                                        <td>
                                            <span style={{
                                                background: "#D1FAE5",
                                                color: "#065F46",
                                                padding: "3px 8px",
                                                borderRadius: "12px",
                                                fontSize: "11px",
                                                fontWeight: "700"
                                            }}>
                                                {job.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                style={{
                                                    background: "transparent",
                                                    color: "#DC2626",
                                                    border: "none",
                                                    cursor: "pointer",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "4px",
                                                    fontWeight: "600"
                                                }}
                                                onClick={() => handleDelete(job.id)}
                                            >
                                                <FaTrash /> Delete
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

export default JobPost;

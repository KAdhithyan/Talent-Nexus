import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { FaSearch, FaFilePdf, FaGraduationCap, FaEnvelope, FaPhone, FaMagic, FaExternalLinkAlt } from "react-icons/fa";

import RecruiterSidebar from "./components/RecruiterSidebar";
import RecruiterTopbar from "./components/RecruiterTopbar";
import api from "../../api/api";
import { useToast } from "../../context/ToastContext";
import "./styles/Recruiter.css";

function Candidates() {
    const [collapsed, setCollapsed] = useState(false);
    const [searchParams] = useSearchParams();
    const initialJobId = searchParams.get("jobId");
    const { toast } = useToast();

    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(initialJobId || "");
    const [applicants, setApplicants] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);

    // Talent Search Filters
    const [searchSkills, setSearchSkills] = useState("");
    const [searchDegree, setSearchDegree] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    const recruiter = JSON.parse(localStorage.getItem("recruiter")) || {};

    useEffect(() => {
        if (recruiter?.id) {
            fetchRecruiterJobs();
        }
    }, [recruiter?.id]);

    useEffect(() => {
        if (selectedJobId) {
            fetchJobApplicants(selectedJobId);
        } else {
            searchTalentPool();
        }
    }, [selectedJobId]);

    const fetchRecruiterJobs = async () => {
        try {
            const res = await api.get(`/recruiter/jobs/${recruiter.id}`);
            setJobs(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchJobApplicants = async (jobId) => {
        try {
            setLoading(true);
            const res = await api.get(`/recruiter/job/${jobId}/applicants?recruiter_id=${recruiter.id}`);
            setApplicants(res.data);
        } catch (err) {
            console.error("Failed to fetch applicants:", err);
        } finally {
            setLoading(false);
        }
    };

    const searchTalentPool = async () => {
        try {
            setLoading(true);
            const params = {
                skills: searchSkills || undefined,
                degree: searchDegree !== "All" ? searchDegree : undefined,
                query: searchQuery || undefined
            };
            const res = await api.get("/recruiter/candidates/search", { params });
            setCandidates(res.data);
        } catch (err) {
            console.error("Failed to search candidates:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (appId, newStatus) => {
        try {
            const res = await api.put(
                `/recruiter/application/${appId}/status?recruiter_id=${recruiter.id}`,
                { status: newStatus }
            );
            toast.success(res.data.message || `Status updated to ${newStatus}`);
            fetchJobApplicants(selectedJobId);
        } catch (err) {
            toast.error(err.response?.data?.detail || "Status update failed.");
        }
    };

    const openResume = (studentId) => {
        window.open(`http://127.0.0.1:8000/resume/view/${studentId}`, "_blank");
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
                        Candidate Search & Applicant Management
                    </h1>
                    <p style={{ margin: "4px 0 0", color: "#64748B", fontSize: "14px" }}>
                        Filter applicants by role or search the entire verified TalentNexus candidate pool.
                    </p>
                </div>

                {/* Job Applicant Selector / Mode Switcher */}
                <div className="recruiter-panel" style={{ padding: "18px 24px" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
                        <div>
                            <strong style={{ fontSize: "13.5px", color: "#334155" }}>Review Mode: </strong>
                        </div>

                        <select
                            value={selectedJobId}
                            onChange={(e) => setSelectedJobId(e.target.value)}
                            style={{
                                padding: "8px 14px",
                                border: "1px solid #CBD5E1",
                                borderRadius: "8px",
                                fontSize: "13.5px",
                                fontWeight: "600",
                                color: "#111D35"
                            }}
                        >
                            <option value="">🔎 Search Full Candidate Pool</option>
                            {jobs.map((j) => (
                                <option key={j.id} value={j.id}>
                                    📋 Applicants for: {j.job_title}
                                </option>
                            ))}
                        </select>

                        {selectedJobId && (
                            <button
                                className="recruiter-btn secondary"
                                style={{ padding: "6px 14px", fontSize: "12px" }}
                                onClick={() => setSelectedJobId("")}
                            >
                                Switch to Search All Candidates
                            </button>
                        )}
                    </div>
                </div>

                {selectedJobId ? (
                    /* Job Applicants List Mode */
                    <div className="recruiter-panel">
                        <h3>
                            Applicants for {jobs.find(j => String(j.id) === String(selectedJobId))?.job_title || "Selected Job"} ({applicants.length})
                        </h3>

                        {loading ? (
                            <p style={{ color: "#64748B" }}>Loading applicants...</p>
                        ) : applicants.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "30px", color: "#64748B" }}>
                                <p>No candidates have applied to this position yet.</p>
                            </div>
                        ) : (
                            <table className="recruiter-table">
                                <thead>
                                    <tr>
                                        <th>Candidate</th>
                                        <th>Education</th>
                                        <th>Key Skills</th>
                                        <th>ATS Score</th>
                                        <th>Applied Date</th>
                                        <th>Resume</th>
                                        <th>Update Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applicants.map((app) => (
                                        <tr key={app.application_id}>
                                            <td>
                                                <strong style={{ color: "#111D35" }}>{app.candidate_name}</strong>
                                                <div style={{ fontSize: "12px", color: "#64748B" }}>
                                                    {app.email}
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: "13px", fontWeight: "600" }}>{app.degree}</div>
                                                <div style={{ fontSize: "12px", color: "#64748B" }}>{app.college}</div>
                                            </td>
                                            <td>
                                                <span style={{ fontSize: "12px", color: "#334155" }}>
                                                    {app.skills || "Not specified"}
                                                </span>
                                            </td>
                                            <td>
                                                {app.ats_score ? (
                                                    <span style={{
                                                        background: "#D1FAE5",
                                                        color: "#065F46",
                                                        padding: "3px 8px",
                                                        borderRadius: "12px",
                                                        fontWeight: "700",
                                                        fontSize: "12px"
                                                    }}>
                                                        {app.ats_score}%
                                                    </span>
                                                ) : "—"}
                                            </td>
                                            <td>{app.applied_at}</td>
                                            <td>
                                                {app.resume_file ? (
                                                    <button
                                                        className="recruiter-btn"
                                                        style={{ padding: "6px 12px", fontSize: "12px" }}
                                                        onClick={() => openResume(app.student_id)}
                                                    >
                                                        <FaFilePdf /> View
                                                    </button>
                                                ) : (
                                                    <span style={{ color: "#94A3B8", fontSize: "12px" }}>No Resume</span>
                                                )}
                                            </td>
                                            <td>
                                                <select
                                                    className="status-select"
                                                    value={app.application_status}
                                                    onChange={(e) => handleStatusChange(app.application_id, e.target.value)}
                                                >
                                                    <option value="Applied">Applied</option>
                                                    <option value="Under Review">Under Review</option>
                                                    <option value="Shortlisted">Shortlisted</option>
                                                    <option value="Interview">Interview</option>
                                                    <option value="Selected">Selected</option>
                                                    <option value="Rejected">Rejected</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                ) : (
                    /* Talent Pool Search Mode */
                    <>
                        <div className="recruiter-panel" style={{ padding: "18px 24px" }}>
                            <form
                                style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: "12px" }}
                                onSubmit={(e) => { e.preventDefault(); searchTalentPool(); }}
                            >
                                <input
                                    type="text"
                                    placeholder="Search by candidate name, skill, or keyword..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ padding: "10px", border: "1px solid #CBD5E1", borderRadius: "8px" }}
                                />

                                <input
                                    type="text"
                                    placeholder="Required Skill (e.g. React, Python)"
                                    value={searchSkills}
                                    onChange={(e) => setSearchSkills(e.target.value)}
                                    style={{ padding: "10px", border: "1px solid #CBD5E1", borderRadius: "8px" }}
                                />

                                <select
                                    value={searchDegree}
                                    onChange={(e) => setSearchDegree(e.target.value)}
                                    style={{ padding: "10px", border: "1px solid #CBD5E1", borderRadius: "8px" }}
                                >
                                    <option value="All">All Degrees</option>
                                    <option value="B.Tech">B.Tech</option>
                                    <option value="B.E">B.E</option>
                                    <option value="M.Tech">M.Tech</option>
                                    <option value="BCA">BCA</option>
                                    <option value="MCA">MCA</option>
                                </select>

                                <button type="submit" className="recruiter-btn">
                                    <FaSearch /> Filter
                                </button>
                            </form>
                        </div>

                        {loading ? (
                            <p style={{ textAlign: "center", padding: "40px", color: "#64748B" }}>Searching talent pool...</p>
                        ) : candidates.length === 0 ? (
                            <p style={{ textAlign: "center", padding: "40px", color: "#64748B" }}>No candidates found matching your criteria.</p>
                        ) : (
                            <div className="candidates-grid">
                                {candidates.map((cand) => (
                                    <div key={cand.id} className="candidate-card">
                                        <div>
                                            <div className="candidate-header">
                                                <div>
                                                    <h3 className="candidate-name">{cand.name}</h3>
                                                    <div className="candidate-sub">
                                                        <FaGraduationCap style={{ marginRight: "4px" }} />
                                                        {cand.degree} in {cand.branch}
                                                    </div>
                                                    <div className="candidate-sub">{cand.college}</div>
                                                </div>

                                                {cand.ats_score && (
                                                    <span style={{
                                                        background: "#D1FAE5",
                                                        color: "#065F46",
                                                        fontSize: "12px",
                                                        fontWeight: "700",
                                                        padding: "4px 8px",
                                                        borderRadius: "12px"
                                                    }}>
                                                        ATS {cand.ats_score}%
                                                    </span>
                                                )}
                                            </div>

                                            <div style={{ margin: "12px 0", fontSize: "13px", color: "#475569" }}>
                                                <strong>Skills: </strong>
                                                <span style={{ color: "#111D35" }}>{cand.skills}</span>
                                            </div>

                                            <div style={{ display: "flex", gap: "12px", fontSize: "12.5px", color: "#64748B" }}>
                                                <span><FaEnvelope /> {cand.email}</span>
                                                {cand.phone && <span><FaPhone /> {cand.phone}</span>}
                                            </div>
                                        </div>

                                        <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            {cand.has_resume ? (
                                                <button
                                                    className="recruiter-btn"
                                                    style={{ padding: "6px 14px", fontSize: "12px" }}
                                                    onClick={() => openResume(cand.id)}
                                                >
                                                    <FaFilePdf /> View Stored Resume
                                                </button>
                                            ) : (
                                                <span style={{ fontSize: "12px", color: "#94A3B8" }}>No resume uploaded</span>
                                            )}

                                            {cand.linkedin && (
                                                <a href={cand.linkedin} target="_blank" rel="noreferrer" style={{ color: "#4F46E5", fontSize: "13px", fontWeight: "600", textDecoration: "none" }}>
                                                    LinkedIn <FaExternalLinkAlt style={{ fontSize: "10px" }} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Candidates;

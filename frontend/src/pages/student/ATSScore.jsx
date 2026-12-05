import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaCheckCircle, FaExclamationTriangle, FaLightbulb, FaMagic, FaFileAlt } from "react-icons/fa";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import api from "../../api/api";
import { useToast } from "../../context/ToastContext";
import "./styles/ATSScore.css";

function ATSScore() {
    const [collapsed, setCollapsed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [atsData, setAtsData] = useState(null);
    const [error, setError] = useState("");
    const { toast } = useToast();

    // Job Matcher State
    const [targetTitle, setTargetTitle] = useState("");
    const [targetSkills, setTargetSkills] = useState("");
    const [targetDesc, setTargetDesc] = useState("");
    const [matchResult, setMatchResult] = useState(null);
    const [matching, setMatching] = useState(false);

    const student = JSON.parse(localStorage.getItem("student")) || {};

    useEffect(() => {
        if (student?.id) {
            fetchATSAnalysis();
        }
    }, [student?.id]);

    const fetchATSAnalysis = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await api.get(`/resume/ats/${student.id}`);
            setAtsData(res.data);
        } catch (err) {
            console.error("ATS fetch error:", err);
            setError(err.response?.data?.detail || "Could not calculate ATS score. Please upload your resume first.");
        } finally {
            setLoading(false);
        }
    };

    const handleMatchJob = async (e) => {
        e.preventDefault();
        try {
            setMatching(true);
            const res = await api.post(`/resume/ats/match/${student.id}`, {
                title: targetTitle,
                required_skills: targetSkills,
                description: targetDesc
            });
            setMatchResult(res.data);
            toast.success("Job match confidence calculated!");
        } catch (err) {
            toast.error(err.response?.data?.detail || "Job matching calculation failed.");
        } finally {
            setMatching(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return "#10B981"; // Emerald
        if (score >= 60) return "#F59E0B"; // Amber
        return "#EF4444"; // Red
    };

    const getLevelText = (score) => {
        if (score >= 85) return "Excellent (ATS Ready)";
        if (score >= 70) return "Good Match";
        if (score >= 50) return "Average (Needs Polish)";
        return "Low (High Risk)";
    };

    return (
        <div style={{ display: "flex" }}>
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <div
                className="ats-container"
                style={{
                    marginLeft: collapsed ? "76px" : "248px",
                    width: `calc(100% - ${collapsed ? "76px" : "248px"})`
                }}
            >
                <Topbar />

                <div className="ats-header">
                    <h1>AI ATS Resume Intelligence</h1>
                    <p>Transparent evaluation score and keyword optimization powered by recruitment algorithms.</p>
                </div>

                {loading ? (
                    <div style={{ textAlign: "center", padding: "60px", color: "#64748B" }}>
                        <FaMagic className="fa-spin" style={{ fontSize: "32px", color: "#4F46E5" }} />
                        <p style={{ marginTop: "12px", fontWeight: "600" }}>Evaluating your resume against ATS criteria...</p>
                    </div>
                ) : error ? (
                    <div style={{
                        background: "white",
                        borderRadius: "16px",
                        padding: "40px",
                        textAlign: "center",
                        maxWidth: "600px",
                        margin: "40px auto",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
                    }}>
                        <FaFileAlt style={{ fontSize: "60px", color: "#94A3B8", marginBottom: "16px" }} />
                        <h2 style={{ color: "#0F172A", marginBottom: "8px" }}>Resume Not Detected</h2>
                        <p style={{ color: "#64748B", marginBottom: "24px" }}>{error}</p>
                        <Link
                            to="/student/resume"
                            style={{
                                background: "#4F46E5",
                                color: "white",
                                padding: "12px 24px",
                                borderRadius: "10px",
                                textDecoration: "none",
                                fontWeight: "600"
                            }}
                        >
                            Upload Resume Now
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Overview: Score Dial & Category Breakdown */}
                        <div className="ats-overview-grid">
                            <div className="ats-score-card">
                                <h3>Overall ATS Score</h3>
                                <div
                                    className="score-dial"
                                    style={{
                                        border: `10px solid ${getScoreColor(atsData.overall_score)}`,
                                        background: "#F8FAFC"
                                    }}
                                >
                                    <span
                                        className="score-number"
                                        style={{ color: getScoreColor(atsData.overall_score) }}
                                    >
                                        {atsData.overall_score}
                                    </span>
                                    <span className="score-max">out of 100</span>
                                </div>
                                <span
                                    className="score-level-badge"
                                    style={{
                                        background: `${getScoreColor(atsData.overall_score)}18`,
                                        color: getScoreColor(atsData.overall_score)
                                    }}
                                >
                                    {getLevelText(atsData.overall_score)}
                                </span>
                            </div>

                            <div className="ats-breakdown-card">
                                <h3>Transparent Scoring Breakdown</h3>

                                <div className="breakdown-item">
                                    <div className="breakdown-item-header">
                                        <span>Technical Skills & Variety</span>
                                        <span>{atsData.breakdown.skills_score} / 25</span>
                                    </div>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar-fill"
                                            style={{
                                                width: `${(atsData.breakdown.skills_score / 25) * 100}%`,
                                                background: "#4F46E5"
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="breakdown-item">
                                    <div className="breakdown-item-header">
                                        <span>Academic Credentials & Degree</span>
                                        <span>{atsData.breakdown.education_score} / 20</span>
                                    </div>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar-fill"
                                            style={{
                                                width: `${(atsData.breakdown.education_score / 20) * 100}%`,
                                                background: "#10B981"
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="breakdown-item">
                                    <div className="breakdown-item-header">
                                        <span>Projects & Work Experience</span>
                                        <span>{atsData.breakdown.experience_score} / 25</span>
                                    </div>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar-fill"
                                            style={{
                                                width: `${(atsData.breakdown.experience_score / 25) * 100}%`,
                                                background: "#8B5CF6"
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="breakdown-item">
                                    <div className="breakdown-item-header">
                                        <span>Keywords & Action Verbs</span>
                                        <span>{atsData.breakdown.keywords_score} / 15</span>
                                    </div>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar-fill"
                                            style={{
                                                width: `${(atsData.breakdown.keywords_score / 15) * 100}%`,
                                                background: "#F59E0B"
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="breakdown-item">
                                    <div className="breakdown-item-header">
                                        <span>Resume Structure & Contact Completeness</span>
                                        <span>{atsData.breakdown.structure_score} / 15</span>
                                    </div>
                                    <div className="breakdown-bar-bg">
                                        <div
                                            className="breakdown-bar-fill"
                                            style={{
                                                width: `${(atsData.breakdown.structure_score / 15) * 100}%`,
                                                background: "#06B6D4"
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Strengths & Missing Keywords */}
                        <div className="ats-insights-grid">
                            <div className="insight-card">
                                <h3>
                                    <FaCheckCircle style={{ color: "#10B981" }} />
                                    Identified Strengths
                                </h3>
                                <ul className="strengths-list">
                                    {atsData.strengths.map((str, idx) => (
                                        <li key={idx}>
                                            <span style={{ color: "#10B981" }}>✓</span>
                                            {str}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="insight-card">
                                <h3>
                                    <FaExclamationTriangle style={{ color: "#F59E0B" }} />
                                    Recommended Industry Keywords
                                </h3>
                                <p style={{ fontSize: "13px", color: "#64748B", margin: "0 0 10px" }}>
                                    Adding these keywords where applicable increases candidate search visibility:
                                </p>
                                <div className="tag-cloud">
                                    {atsData.missing_keywords.map((kw, idx) => (
                                        <span key={idx} className="keyword-tag missing">
                                            + {kw}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Suggestions Card */}
                        <div className="insight-card" style={{ marginBottom: "30px" }}>
                            <h3>
                                <FaLightbulb style={{ color: "#F59E0B" }} />
                                AI Improvement Advice
                            </h3>
                            <ul className="suggestions-list">
                                {atsData.suggestions.map((sug, idx) => (
                                    <li key={idx}>
                                        <span style={{ color: "#4F46E5", fontWeight: "bold" }}>•</span>
                                        {sug}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Interactive Target Job Matcher */}
                        <div className="job-matcher-section">
                            <h3>
                                <FaMagic style={{ color: "#4F46E5" }} />
                                Test Resume Against a Target Job Description
                            </h3>
                            <p style={{ color: "#64748B", fontSize: "13.5px" }}>
                                Paste required skills or a job posting description to simulate how an ATS screening filter will evaluate your resume.
                            </p>

                            <form className="job-matcher-form" onSubmit={handleMatchJob}>
                                <input
                                    type="text"
                                    placeholder="Target Job Title (e.g. Frontend Developer, Cloud Engineer)"
                                    value={targetTitle}
                                    onChange={(e) => setTargetTitle(e.target.value)}
                                />
                                <input
                                    type="text"
                                    placeholder="Required Skills (comma separated, e.g. React, TypeScript, Docker, SQL)"
                                    value={targetSkills}
                                    onChange={(e) => setTargetSkills(e.target.value)}
                                    required
                                />
                                <textarea
                                    rows="4"
                                    placeholder="Paste Job Description snippet..."
                                    value={targetDesc}
                                    onChange={(e) => setTargetDesc(e.target.value)}
                                />
                                <button type="submit" className="match-submit-btn" disabled={matching}>
                                    {matching ? "Analyzing Match..." : "Calculate Job Match %"}
                                </button>
                            </form>

                            {matchResult && (
                                <div style={{
                                    marginTop: "20px",
                                    padding: "20px",
                                    background: "#F8FAFC",
                                    border: "1px solid #E2E8F0",
                                    borderRadius: "12px"
                                }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "12px" }}>
                                        <div style={{
                                            fontSize: "32px",
                                            fontWeight: "800",
                                            color: getScoreColor(matchResult.match_score)
                                        }}>
                                            {matchResult.match_score}%
                                        </div>
                                        <div>
                                            <h4 style={{ margin: 0, color: "#0F172A" }}>Role Match Confidence</h4>
                                            <p style={{ margin: "2px 0 0", color: "#64748B", fontSize: "13px" }}>
                                                {matchResult.explanation}
                                            </p>
                                        </div>
                                    </div>

                                    {matchResult.matched_skills.length > 0 && (
                                        <div style={{ marginTop: "10px" }}>
                                            <strong style={{ fontSize: "13px", color: "#065F46" }}>Matched Skills: </strong>
                                            {matchResult.matched_skills.map((s, idx) => (
                                                <span key={idx} style={{
                                                    background: "#D1FAE5",
                                                    color: "#065F46",
                                                    fontSize: "12px",
                                                    padding: "3px 8px",
                                                    borderRadius: "12px",
                                                    marginRight: "6px"
                                                }}>
                                                    ✓ {s}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {matchResult.missing_skills.length > 0 && (
                                        <div style={{ marginTop: "10px" }}>
                                            <strong style={{ fontSize: "13px", color: "#92400E" }}>Missing / Recommended: </strong>
                                            {matchResult.missing_skills.map((s, idx) => (
                                                <span key={idx} style={{
                                                    background: "#FEF3C7",
                                                    color: "#92400E",
                                                    fontSize: "12px",
                                                    padding: "3px 8px",
                                                    borderRadius: "12px",
                                                    marginRight: "6px"
                                                }}>
                                                    ✗ {s}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default ATSScore;

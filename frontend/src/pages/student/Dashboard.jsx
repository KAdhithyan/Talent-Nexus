import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaCheck,
  FaExclamationCircle,
  FaGraduationCap,
  FaBriefcase,
  FaUpload,
  FaExternalLinkAlt,
} from "react-icons/fa";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import api from "../../api/api";
import "./styles/Cards.css";

function Dashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [atsData, setAtsData] = useState(null);
  const [resumeStatus, setResumeStatus] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [appsCount, setAppsCount] = useState(0);

  const student = JSON.parse(localStorage.getItem("student")) || {};

  useEffect(() => {
    if (student?.id) {
      loadDashboardMetrics();
    }
  }, [student?.id]);

  const loadDashboardMetrics = async () => {
    try {
      const [profRes, appRes, recRes, resumeRes] = await Promise.allSettled([
        api.get(`/student/profile/${student.id}`),
        api.get(`/jobs/my-applications/${student.id}`),
        api.get(`/jobs/recommended/${student.id}?limit=4`),
        api.get(`/resume/${student.id}`),
      ]);

      if (profRes.status === "fulfilled" && profRes.value.data) {
        const p = profRes.value.data;
        setProfile(p);
        const fields = [
          "phone",
          "college",
          "degree",
          "branch",
          "cgpa",
          "graduation_year",
          "skills",
          "about",
          "linkedin",
          "github",
        ];
        const filled = fields.filter(
          (f) => p[f] && String(p[f]).trim().length > 0
        ).length;
        setProfileCompletion(Math.round((filled / fields.length) * 100));
      }

      if (appRes.status === "fulfilled" && appRes.value.data) {
        setAppsCount(appRes.value.data.length);
      }

      if (recRes.status === "fulfilled" && recRes.value.data) {
        setRecommendedJobs(recRes.value.data);
      }

      if (resumeRes.status === "fulfilled" && resumeRes.value.data) {
        setResumeStatus(resumeRes.value.data);
        if (resumeRes.value.data.has_resume) {
          try {
            const atsRes = await api.get(`/resume/ats/${student.id}`);
            setAtsData(atsRes.data);
          } catch {
            // ATS not calculated yet
          }
        }
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    }
  };

  const skillsList = (profile?.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const initials = `${(profile?.first_name || student.first_name || "S")[0]}${
    profile?.last_name && profile.last_name !== "-"
      ? profile.last_name[0]
      : student.last_name && student.last_name !== "-"
      ? student.last_name[0]
      : ""
  }`.toUpperCase();

  const fullName = `${profile?.first_name || student.first_name || "Student"} ${
    (profile?.last_name || student.last_name) &&
    (profile?.last_name || student.last_name) !== "-"
      ? profile?.last_name || student.last_name
      : ""
  }`.trim();

  const strengths =
    atsData?.quality_indicators
      ?.filter((q) => q.passed)
      .slice(0, 2)
      .map((q) => q.label) || [
      "Clear, structured resume sections",
      "Relevant technical keywords detected",
    ];

  const improvements = atsData?.suggestions?.slice(0, 2) || [
    "Quantify measurable project outcomes.",
    "Add target role keywords to summary.",
  ];

  return (
    <>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div
        className="tn-workspace-main"
        style={{ marginLeft: collapsed ? "76px" : "248px" }}
      >
        <Topbar title="Overview" />

        {/* Header Row */}
        <div className="tn-page-header">
          <div>
            <h1>Welcome back, {student.first_name || "Student"}.</h1>
            <p>
              Your potential is taking shape. Let's build on your momentum.
            </p>
          </div>

          <Link to="/student/profile" className="tn-btn-primary">
            <span>Complete My Profile</span>
            <FaArrowRight size={12} />
          </Link>
        </div>

        {/* 4-Column KPI Row */}
        <div className="tn-kpi-grid">
          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Profile Completion</span>
            <span className="tn-kpi-value">{profileCompletion}%</span>
            <span className="tn-kpi-sub">
              {profileCompletion < 100
                ? "Add missing details to reach 100%"
                : "Profile is 100% complete"}
            </span>
          </div>

          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Resume Score</span>
            <span className="tn-kpi-value">
              {atsData?.overall_score != null
                ? `${atsData.overall_score} / 100`
                : "—"}
            </span>
            <span
              className={`tn-kpi-sub ${
                atsData?.overall_score != null ? "positive" : ""
              }`}
            >
              {atsData?.overall_score != null
                ? "✓ AI-benchmarked ATS score"
                : "Upload a resume to calculate"}
            </span>
          </div>

          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Skills Identified</span>
            <span className="tn-kpi-value">{skillsList.length}</span>
            <span className="tn-kpi-sub">
              Synced from your profile &amp; resume
            </span>
          </div>

          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Recommended Jobs</span>
            <span className="tn-kpi-value">{recommendedJobs.length}</span>
            <span className="tn-kpi-sub positive">
              {appsCount} active application{appsCount === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* 2-Column Split: Profile Overview + Resume Analysis */}
        <div className="tn-overview-split">
          {/* Profile Overview Card */}
          <div className="tn-card">
            <div className="tn-card-header">
              <h3>Profile Overview</h3>
              <Link to="/student/profile" className="tn-card-link">
                Edit <FaExternalLinkAlt size={10} />
              </Link>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                marginBottom: "18px",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "#EFEEFF",
                  color: "#4F46E5",
                  fontWeight: 700,
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {initials}
              </div>
              <div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "#111D35",
                  }}
                >
                  {fullName}
                </div>
                <div style={{ fontSize: "13px", color: "#68758B" }}>
                  {profile?.degree
                    ? `${profile.degree}${
                        profile.branch ? ` · ${profile.branch}` : ""
                      }`
                    : "Add your degree & specialization"}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "9px",
                fontSize: "13px",
                color: "#475569",
                marginBottom: "18px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <FaGraduationCap style={{ color: "#68758B" }} />
                <span>
                  {profile?.college || "University not set"}
                  {profile?.graduation_year
                    ? ` · Class of ${profile.graduation_year}`
                    : ""}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <FaBriefcase style={{ color: "#68758B" }} />
                <span>
                  {profile?.cgpa
                    ? `CGPA: ${profile.cgpa}`
                    : "Add CGPA & portfolio links"}
                </span>
              </div>
            </div>

            {skillsList.length > 0 && (
              <div className="tn-skill-pills" style={{ marginBottom: "20px" }}>
                {skillsList.slice(0, 4).map((skill, idx) => (
                  <span key={idx} className="tn-skill-pill">
                    {skill}
                  </span>
                ))}
                {skillsList.length > 4 && (
                  <span className="tn-skill-pill indigo">
                    +{skillsList.length - 4} more
                  </span>
                )}
              </div>
            )}

            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "12.5px",
                  marginBottom: "7px",
                }}
              >
                <span style={{ color: "#68758B", fontWeight: 500 }}>
                  Profile completion
                </span>
                <strong style={{ color: "#111D35" }}>
                  {profileCompletion}%
                </strong>
              </div>
              <div className="tn-progress-track">
                <div
                  className="tn-progress-fill"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>
          </div>

          {/* Resume Analysis Card */}
          <div className="tn-card">
            <div className="tn-card-header">
              <h3>Resume Analysis</h3>
              <Link to="/student/atsscore" className="tn-card-link">
                Full report <FaExternalLinkAlt size={10} />
              </Link>
            </div>

            {/* Dashed Upload / File Status Box */}
            <div
              style={{
                border: "1.5px dashed #CBD5E1",
                borderRadius: "10px",
                background: "#F7F9FC",
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "13.5px",
                    fontWeight: 600,
                    color: "#111D35",
                  }}
                >
                  {resumeStatus?.has_resume
                    ? resumeStatus.original_filename || resumeStatus.resume_file
                    : "No resume uploaded yet"}
                </div>
                <div style={{ fontSize: "12px", color: "#68758B" }}>
                  PDF or DOCX, up to 5 MB · Structured AI extraction
                </div>
              </div>

              <Link to="/student/resume" className="tn-btn-secondary">
                <FaUpload size={12} />
                <span>
                  {resumeStatus?.has_resume ? "Manage resume" : "Upload resume"}
                </span>
              </Link>
            </div>

            {/* 3-Column Summary */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "0.8fr 1.1fr 1.1fr",
                gap: "16px",
                paddingBottom: "18px",
                borderBottom: "1px solid #E5E9F0",
                marginBottom: "16px",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: "#68758B",
                    marginBottom: "6px",
                  }}
                >
                  RESUME SCORE
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: 700,
                    color: "#111D35",
                  }}
                >
                  {atsData?.overall_score != null
                    ? `${atsData.overall_score} / 100`
                    : "—"}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#13795B",
                  }}
                >
                  {atsData ? "Ready for applications" : "Pending upload"}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: "#13795B",
                    marginBottom: "8px",
                  }}
                >
                  STRENGTHS
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    fontSize: "12.5px",
                    color: "#111D35",
                  }}
                >
                  {strengths.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "6px",
                      }}
                    >
                      <FaCheck
                        size={10}
                        style={{ color: "#13795B", marginTop: "3px", flexShrink: 0 }}
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: "#B45309",
                    marginBottom: "8px",
                  }}
                >
                  AREAS FOR IMPROVEMENT
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    fontSize: "12.5px",
                    color: "#475569",
                  }}
                >
                  {improvements.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "6px",
                      }}
                    >
                      <FaExclamationCircle
                        size={11}
                        style={{ color: "#D97706", marginTop: "3px", flexShrink: 0 }}
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Extracted Skills */}
            <div>
              <div
                style={{
                  fontSize: "10.5px",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  color: "#68758B",
                  marginBottom: "8px",
                }}
              >
                EXTRACTED SKILLS
              </div>
              <div className="tn-skill-pills">
                {skillsList.length > 0 ? (
                  <>
                    {skillsList.slice(0, 5).map((s, idx) => (
                      <span key={idx} className="tn-skill-pill">
                        {s}
                      </span>
                    ))}
                    {skillsList.length > 5 && (
                      <span className="tn-skill-pill indigo">
                        +{skillsList.length - 5} more
                      </span>
                    )}
                  </>
                ) : (
                  <span style={{ fontSize: "12.5px", color: "#68758B" }}>
                    Upload a resume to extract technical skills automatically.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Opportunities Row */}
        <div className="tn-card">
          <div className="tn-card-header">
            <h3>Recommended Opportunities</h3>
            <Link to="/student/jobs" className="tn-card-link">
              View all <FaArrowRight size={10} />
            </Link>
          </div>

          {recommendedJobs.length === 0 ? (
            <p style={{ fontSize: "13.5px", color: "#68758B", margin: 0 }}>
              Complete your skills in My Profile to unlock AI-matched job
              recommendations.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "14px",
              }}
            >
              {recommendedJobs.map((job) => (
                <div
                  key={job.id}
                  style={{
                    border: "1px solid #E5E9F0",
                    borderRadius: "10px",
                    padding: "16px",
                    background: "#F7F9FC",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: "#68758B",
                        }}
                      >
                        {job.company_name}
                      </span>
                      {job.match_score != null && (
                        <span className="tn-badge-match">
                          {job.match_score}% match
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "#111D35",
                        marginBottom: "4px",
                      }}
                    >
                      {job.job_title}
                    </div>
                    <div style={{ fontSize: "12.5px", color: "#68758B" }}>
                      {job.location} · {job.employment_type}
                    </div>
                  </div>

                  <Link
                    to="/student/jobs"
                    className="tn-card-link"
                    style={{ fontSize: "12.5px" }}
                  >
                    View &amp; Apply <FaArrowRight size={10} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;

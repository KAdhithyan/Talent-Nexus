import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  FaCheckCircle,
  FaDownload,
  FaSyncAlt,
  FaTrash,
  FaMagic,
  FaExternalLinkAlt,
  FaFilePdf,
  FaFileWord,
  FaArrowRight,
} from "react-icons/fa";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ResumeUpload from "./components/ResumeUpload";
import ResumeReviewModal from "./components/ResumeReviewModal";

import api from "../../api/api";
import { useToast } from "../../context/ToastContext";

import "./styles/Resume.css";

function Resume() {
  const [collapsed, setCollapsed] = useState(false);
  const [resume, setResume] = useState(null);
  const [atsData, setAtsData] = useState(null);
  const [reviewComparison, setReviewComparison] = useState([]);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loadingReview, setLoadingReview] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const replaceInputRef = useRef(null);
  const { toast, confirm } = useToast();

  const student = JSON.parse(localStorage.getItem("student")) || {};

  useEffect(() => {
    if (student?.id) {
      loadResumeAndATS();
    }
  }, [student?.id]);

  const loadResumeAndATS = async () => {
    try {
      const res = await api.get(`/resume/${student.id}`);
      if (res.data && res.data.resume_file) {
        setResume(res.data);
        try {
          const atsRes = await api.get(`/resume/ats/${student.id}`);
          setAtsData(atsRes.data);
        } catch {
          setAtsData(null);
        }
      } else {
        setResume(null);
        setAtsData(null);
      }
    } catch (err) {
      console.error("Failed to load resume:", err);
      setResume(null);
    }
  };

  const handleUploadSuccess = (data) => {
    setResume({
      resume_file: data.file,
      resume_uploaded_at: data.resume_uploaded_at || new Date().toISOString(),
    });
    loadResumeAndATS();

    if (data.comparison && data.comparison.length > 0) {
      setReviewComparison(data.comparison);
      setIsReviewOpen(true);
    }
  };

  const handleOpenReview = async () => {
    try {
      setLoadingReview(true);
      const res = await api.get(`/resume/parse/${student.id}`);
      if (res.data && res.data.comparison) {
        setReviewComparison(res.data.comparison);
        setIsReviewOpen(true);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Could not parse resume at this time."
      );
    } finally {
      setLoadingReview(false);
    }
  };

  const handleReplaceFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = [".pdf", ".doc", ".docx"];
    const ext = "." + file.name.split(".").pop().toLowerCase();
    if (!allowed.includes(ext)) {
      toast.warning("Only PDF, DOC, or DOCX files are allowed.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setReplacing(true);
      const res = await api.post(`/resume/upload/${student.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Resume replaced and re-analyzed!");
      handleUploadSuccess(res.data);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to replace resume.");
    } finally {
      setReplacing(false);
      e.target.value = "";
    }
  };

  const handleDeleteResume = async () => {
    const ok = await confirm({
      title: "Delete Resume",
      message:
        "Are you sure you want to delete your uploaded resume? Your ATS analysis will be cleared.",
      confirmText: "Delete Resume",
      danger: true,
    });
    if (!ok) return;

    try {
      await api.delete(`/resume/${student.id}`);
      toast.success("Resume deleted successfully.");
      setResume(null);
      setAtsData(null);
      setReviewComparison([]);
      setIsReviewOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to delete resume.");
    }
  };

  const handleDownloadReport = () => {
    if (!atsData) {
      toast.info("Upload a resume first to generate an ATS report.");
      return;
    }
    const report = [
      `TALENTNEXUS RESUME INTELLIGENCE REPORT`,
      `Candidate: ${student.first_name || ""} ${student.last_name || ""}`,
      `File: ${resume?.resume_file || "N/A"}`,
      `Overall ATS Score: ${atsData.overall_score}/100`,
      ``,
      `TOP PRIORITIES TO STAND OUT:`,
      ...(atsData.suggestions || []).map((s, i) => `${i + 1}. ${s}`),
      ``,
      `MISSING KEYWORDS:`,
      ...(atsData.missing_keywords || ["None"]),
    ].join("\n");

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TalentNexus_ATS_Report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("ATS Intelligence Report downloaded!");
  };

  const isPdf = resume?.resume_file?.toLowerCase().endsWith(".pdf");
  const score = atsData?.overall_score ?? 0;
  const circumference = 2 * Math.PI * 38;
  const strokeOffset = circumference - (score / 100) * circumference;

  const suggestions =
    atsData?.suggestions?.slice(0, 3) || [
      "Quantify measurable project outcomes with percentages or metrics.",
      "Highlight core technical skills in your top summary section.",
      "Add your portfolio or GitHub link directly in the resume header.",
    ];

  const priorityTags = [
    { label: "High impact", cls: "amber" },
    { label: "Skill gap", cls: "indigo" },
    { label: "Quick win", cls: "green" },
  ];

  return (
    <div className="tn-resume-layout">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div
        className="tn-workspace-main"
        style={{
          marginLeft: collapsed ? "76px" : "248px",
          width: `calc(100% - ${collapsed ? "76px" : "248px"})`,
        }}
      >
        <Topbar title="Resume intelligence" />

        {/* Header */}
        <div className="tn-page-header">
          <div>
            <h1>Turn your experience into impact.</h1>
            <p>
              A clearer story. Stronger skills. A more confident next step.
            </p>
          </div>

          {resume && (
            <button
              type="button"
              className="tn-btn-secondary"
              onClick={handleDownloadReport}
            >
              <FaDownload size={12} />
              <span>Download report</span>
            </button>
          )}
        </div>

        {resume ? (
          <>
            {/* Status Bar Card */}
            <div className="tn-resume-status-bar">
              <div className="tn-resume-file-info">
                <div className="tn-file-badge-icon">
                  {isPdf ? <FaFilePdf size={18} /> : <FaFileWord size={18} />}
                </div>
                <div>
                  <div className="tn-file-title">{resume.resume_file}</div>
                  <div className="tn-file-meta">
                    {isPdf ? "PDF" : "Document"} · Uploaded{" "}
                    {resume.resume_uploaded_at
                      ? new Date(resume.resume_uploaded_at).toLocaleDateString()
                      : "Recently"}
                  </div>
                </div>
                <span className="tn-badge-match">
                  <FaCheckCircle size={11} /> Analysis complete
                </span>
              </div>

              <div className="tn-resume-bar-actions">
                <button
                  type="button"
                  className="tn-btn-secondary"
                  onClick={handleOpenReview}
                  disabled={loadingReview}
                >
                  <FaMagic size={12} style={{ color: "#4F46E5" }} />
                  <span>
                    {loadingReview ? "Parsing..." : "Sync to Profile"}
                  </span>
                </button>

                <input
                  ref={replaceInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  style={{ display: "none" }}
                  onChange={handleReplaceFile}
                />
                <button
                  type="button"
                  className="tn-btn-secondary"
                  onClick={() => replaceInputRef.current?.click()}
                  disabled={replacing}
                >
                  <FaSyncAlt size={12} />
                  <span>{replacing ? "Uploading..." : "Replace resume"}</span>
                </button>

                <button
                  type="button"
                  className="tn-btn-danger-outline"
                  onClick={handleDeleteResume}
                  title="Delete resume"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>

            {/* 2-Column Content Grid */}
            <div className="tn-resume-grid">
              {/* Left: Embedded Resume Preview */}
              <div className="tn-card tn-resume-preview-card">
                <div className="tn-card-header">
                  <h3>Your resume</h3>
                  <a
                    href={`http://127.0.0.1:8000/resume/view/${student.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="tn-card-link"
                  >
                    Open full view <FaExternalLinkAlt size={10} />
                  </a>
                </div>

                {isPdf ? (
                  <iframe
                    src={`http://127.0.0.1:8000/resume/view/${student.id}`}
                    title="Resume Preview"
                    className="tn-resume-iframe"
                  />
                ) : (
                  <div className="tn-docx-preview-box">
                    <FaFileWord size={40} style={{ color: "#4F46E5" }} />
                    <h4>{resume.resume_file}</h4>
                    <p>
                      DOC/DOCX files are parsed for AI intelligence and can be
                      downloaded directly for viewing.
                    </p>
                    <a
                      href={`http://127.0.0.1:8000/resume/view/${student.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="tn-btn-primary"
                    >
                      <FaDownload size={12} /> Download Document
                    </a>
                  </div>
                )}
              </div>

              {/* Right: Resume Intelligence + Three Ways to Stand Out */}
              <div className="tn-resume-right-col">
                {/* Resume Intelligence Donut Card */}
                <div className="tn-card">
                  <div className="tn-card-header">
                    <h3>Resume intelligence</h3>
                    <span className="tn-badge-pale">✦ AI analysis</span>
                  </div>

                  <div className="tn-donut-row">
                    <div className="tn-donut-wrap">
                      <svg width="96" height="96" viewBox="0 0 96 96">
                        <circle
                          cx="48"
                          cy="48"
                          r="38"
                          fill="none"
                          stroke="#EFEEFF"
                          strokeWidth="8"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="38"
                          fill="none"
                          stroke="#4F46E5"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeOffset}
                          transform="rotate(-90 48 48)"
                        />
                      </svg>
                      <div className="tn-donut-center">
                        <strong>{atsData ? score : "—"}</strong>
                        <span>/ 100</span>
                      </div>
                    </div>

                    <div className="tn-donut-copy">
                      <h4>
                        {score >= 80
                          ? "Strong, competitive profile"
                          : score >= 60
                          ? "Solid foundation with room to sharpen"
                          : "Needs targeted keyword alignment"}
                      </h4>
                      <p>
                        Your resume is evaluated across structure, skills
                        coverage, quantifiable impact, and role alignment.
                      </p>
                      <Link to="/student/atsscore" className="tn-card-link">
                        Full ATS breakdown <FaArrowRight size={10} />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Three Ways to Stand Out */}
                <div className="tn-card">
                  <div className="tn-card-header">
                    <h3>Three ways to stand out</h3>
                    <span style={{ fontSize: "12px", color: "#68758B" }}>
                      Prioritized for you
                    </span>
                  </div>

                  <div className="tn-standout-list">
                    {suggestions.map((text, idx) => {
                      const tag = priorityTags[idx] || priorityTags[2];
                      return (
                        <div key={idx} className="tn-standout-item">
                          <span className="tn-standout-num">
                            0{idx + 1}
                          </span>
                          <div className="tn-standout-body">
                            <p>{text}</p>
                            <span className={`tn-priority-tag ${tag.cls}`}>
                              {tag.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="resume-page">
            <ResumeUpload onUploadSuccess={handleUploadSuccess} />
          </div>
        )}

        <ResumeReviewModal
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          comparisonData={reviewComparison}
          studentId={student.id}
          onSuccess={() => {
            loadResumeAndATS();
          }}
        />
      </div>
    </div>
  );
}

export default Resume;

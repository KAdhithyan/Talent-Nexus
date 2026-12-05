import { FaFilePdf, FaFileWord, FaMagic, FaEye, FaSyncAlt, FaTrash } from "react-icons/fa";
import { useRef, useState } from "react";

import api from "../../../api/api";
import { useToast } from "../../../context/ToastContext";
import "../styles/Resume.css";

function ResumeCard({ resume, onReviewClick, onReplaceSuccess, onDeleteSuccess }) {

    const student = JSON.parse(
        localStorage.getItem("student")
    ) || {};

    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const { toast, confirm } = useToast();

    const isWordFile = resume.resume_file?.toLowerCase().endsWith(".docx") ||
                       resume.resume_file?.toLowerCase().endsWith(".doc");

    // -------------------------------
    // Replace Resume
    // -------------------------------
    const handleReplace = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("file", file);

            const res = await api.post(
                `/resume/upload/${student.id}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            toast.success(res.data.message || "Resume replaced successfully.");

            if (onReplaceSuccess) {
                onReplaceSuccess(res.data);
            }
        } catch (err) {
            console.error("Replace error:", err);
            toast.error(err.response?.data?.detail || "Failed to replace resume.");
        } finally {
            setLoading(false);
            if (event.target) event.target.value = "";
        }
    };

    // -------------------------------
    // Delete Resume
    // -------------------------------
    const handleDelete = async () => {
        const confirmDelete = await confirm({
            title: "Delete Resume",
            message: "Are you sure you want to delete your resume? Your uploaded file will be permanently removed.",
            confirmText: "Delete Resume",
            danger: true
        });

        if (!confirmDelete) return;

        try {
            setLoading(true);
            const res = await api.delete(
                `/resume/${student.id}`
            );

            toast.success(res.data.message || "Resume deleted successfully.");

            if (onDeleteSuccess) {
                onDeleteSuccess();
            }
        } catch (err) {
            console.error("Delete error:", err);
            toast.error(err.response?.data?.detail || "Failed to delete resume.");
        } finally {
            setLoading(false);
        }
    };

    // -------------------------------
    // Preview / View Resume
    // -------------------------------
    const handlePreview = () => {
        const url = `http://127.0.0.1:8000/resume/view/${student.id}`;
        window.open(url, "_blank");
    };

    const formattedDate = resume.resume_uploaded_at
        ? new Date(resume.resume_uploaded_at).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })
        : "Recently";

    return (
        <div className="resume-card">
            {isWordFile ? (
                <FaFileWord className="upload-icon" style={{ color: "#2B579A" }} />
            ) : (
                <FaFilePdf className="upload-icon" />
            )}

            <h2>Resume Uploaded</h2>

            <h3 style={{
                fontSize: "17px",
                color: "#1E293B",
                wordBreak: "break-all",
                marginBottom: "8px"
            }}>
                {resume.resume_file}
            </h3>

            <p style={{ fontSize: "14px", color: "#64748B", marginBottom: "4px" }}>
                Uploaded On: <strong>{formattedDate}</strong>
            </p>

            {/* Hidden File Input for Replace */}
            <input
                type="file"
                accept=".pdf,.doc,.docx"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleReplace}
            />

            <div className="resume-buttons" style={{ flexWrap: "wrap", justifyContent: "center" }}>
                <button
                    type="button"
                    onClick={handlePreview}
                    disabled={loading}
                    style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                    <FaEye /> {isWordFile ? "Download / View" : "Preview PDF"}
                </button>

                <button
                    type="button"
                    onClick={onReviewClick}
                    disabled={loading}
                    style={{
                        background: "#059669",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px"
                    }}
                >
                    <FaMagic /> Review & Sync Profile
                </button>

                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    style={{
                        background: "#475569",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px"
                    }}
                >
                    <FaSyncAlt /> {loading ? "Uploading..." : "Replace"}
                </button>

                <button
                    type="button"
                    className="delete-btn"
                    onClick={handleDelete}
                    disabled={loading}
                    style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                    <FaTrash /> Delete
                </button>
            </div>
        </div>
    );
}

export default ResumeCard;
import { useState, useRef } from "react";
import { FaCloudUploadAlt, FaSpinner } from "react-icons/fa";

import api from "../../../api/api";
import { useToast } from "../../../context/ToastContext";
import "../styles/Resume.css";

function ResumeUpload({ onUploadSuccess }) {

    const student =
        JSON.parse(localStorage.getItem("student")) || {};

    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef(null);
    const { toast } = useToast();

    const validateFile = (selectedFile) => {
        if (!selectedFile) return false;

        const allowedExtensions = [".pdf", ".docx", ".doc"];
        const fileName = selectedFile.name.toLowerCase();
        const hasValidExt = allowedExtensions.some(ext => fileName.endsWith(ext));

        if (!hasValidExt) {
            toast.error("Invalid file type. Please upload a PDF, DOCX, or DOC file.");
            return false;
        }

        const maxBytes = 10 * 1024 * 1024; // 10MB
        if (selectedFile.size > maxBytes) {
            toast.error("File size exceeds 10MB limit. Please upload a smaller file.");
            return false;
        }

        return true;
    };

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (validateFile(selected)) {
            setFile(selected);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const droppedFile = e.dataTransfer.files[0];
        if (validateFile(droppedFile)) {
            setFile(droppedFile);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            toast.warning("Please select a resume file first.");
            return;
        }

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

            toast.success(res.data.message || "Resume parsed successfully!");

            if (onUploadSuccess) {
                onUploadSuccess(res.data);
            }
        } catch (err) {
            console.error("Resume upload error:", err);
            toast.error(
                err.response?.data?.detail || "Resume upload failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="resume-page">
            <div
                className={`resume-card ${isDragOver ? "drag-over" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <FaCloudUploadAlt className="upload-icon" />

                <h2>Upload Your Resume</h2>

                <p>Drag & drop your resume file here or browse</p>

                <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.doc,.docx"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />

                <button
                    type="button"
                    style={{
                        background: "#EEF2FF",
                        color: "#4F46E5",
                        border: "1px dashed #4F46E5",
                        marginTop: "16px",
                        marginBottom: "16px",
                        fontWeight: "600"
                    }}
                    onClick={() => fileInputRef.current?.click()}
                >
                    Browse Files
                </button>

                {file && (
                    <p className="selected-file">
                        Selected: <strong>{file.name}</strong> ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                )}

                <button
                    onClick={handleUpload}
                    disabled={loading || !file}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "10px"
                    }}
                >
                    {loading ? (
                        <>
                            <FaSpinner className="fa-spin" />
                            Parsing Resume with AI...
                        </>
                    ) : (
                        "Upload & Parse Resume"
                    )}
                </button>

                <small>
                    Supported Formats: PDF, DOCX, DOC (Max: 10MB)
                </small>
            </div>
        </div>
    );
}

export default ResumeUpload;

import { useState, useEffect, useMemo } from "react";
import { FaMagic, FaTimes, FaCheck, FaInfoCircle } from "react-icons/fa";
import api from "../../../api/api";
import { useToast } from "../../../context/ToastContext";
import "../styles/ResumeReviewModal.css";

function ResumeReviewModal({
    isOpen,
    onClose,
    comparisonData = [],
    studentId,
    onSuccess
}) {
    const [selectedFields, setSelectedFields] = useState({});
    const [editedValues, setEditedValues] = useState({});
    const [isApplying, setIsApplying] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const { toast } = useToast();

    // Initialize selections and editable values whenever comparisonData updates
    useEffect(() => {
        if (comparisonData && comparisonData.length > 0) {
            const initialSelected = {};
            const initialValues = {};

            comparisonData.forEach((item) => {
                // By default, only select empty fields that have extracted data (fill_suggested)
                // Preserving manually entered info by default as required!
                initialSelected[item.field] = Boolean(item.should_update_by_default);
                initialValues[item.field] = item.extracted_value || "";
            });

            setSelectedFields(initialSelected);
            setEditedValues(initialValues);
            setErrorMsg("");
        }
    }, [comparisonData]);

    // Group comparison items by category
    const categorizedFields = useMemo(() => {
        const groups = {
            "Personal": [],
            "Education": [],
            "Professional": [],
            "Social": []
        };

        comparisonData.forEach((item) => {
            const cat = item.category || "Personal";
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(item);
        });

        return groups;
    }, [comparisonData]);

    // Statistics
    const stats = useMemo(() => {
        let suggested = 0;
        let conflict = 0;
        let selectedCount = 0;

        comparisonData.forEach((item) => {
            if (item.status === "fill_suggested") suggested++;
            if (item.status === "overwrite_conflict") conflict++;
            if (selectedFields[item.field]) selectedCount++;
        });

        return { suggested, conflict, selectedCount };
    }, [comparisonData, selectedFields]);

    if (!isOpen) return null;

    const handleCheckboxToggle = (field) => {
        setSelectedFields((prev) => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const handleValueChange = (field, val) => {
        setEditedValues((prev) => ({
            ...prev,
            [field]: val
        }));
    };

    const selectAllSuggested = () => {
        const next = {};
        comparisonData.forEach((item) => {
            next[item.field] = item.status === "fill_suggested";
        });
        setSelectedFields(next);
    };

    const selectAllWithData = () => {
        const next = {};
        comparisonData.forEach((item) => {
            next[item.field] = Boolean(item.extracted_value && item.extracted_value.trim());
        });
        setSelectedFields(next);
    };

    const deselectAll = () => {
        const next = {};
        comparisonData.forEach((item) => {
            next[item.field] = false;
        });
        setSelectedFields(next);
    };

    const handleApply = async () => {
        const fieldsToUpdate = {};
        let count = 0;

        Object.keys(selectedFields).forEach((field) => {
            if (selectedFields[field]) {
                fieldsToUpdate[field] = editedValues[field] ?? "";
                count++;
            }
        });

        if (count === 0) {
            setErrorMsg("Please select at least one field to update your profile.");
            return;
        }

        try {
            setIsApplying(true);
            setErrorMsg("");

            const res = await api.post(`/resume/apply-parsed/${studentId}`, {
                fields_to_update: fieldsToUpdate
            });

            // Update localStorage student cache if name was modified
            try {
                const storedStudent = JSON.parse(localStorage.getItem("student")) || {};
                if (fieldsToUpdate.first_name) storedStudent.first_name = fieldsToUpdate.first_name;
                if (fieldsToUpdate.last_name) storedStudent.last_name = fieldsToUpdate.last_name;
                localStorage.setItem("student", JSON.stringify(storedStudent));
            } catch (e) {
                console.error("Failed to update localStorage student:", e);
            }

            toast.success(res.data.message || "Profile updated successfully from resume!");

            if (onSuccess) {
                onSuccess(res.data.student);
            }

            onClose();
        } catch (err) {
            console.error("Apply error:", err);
            setErrorMsg(
                err.response?.data?.detail || "Failed to apply profile changes. Please try again."
            );
        } finally {
            setIsApplying(false);
        }
    };

    const renderBadge = (status) => {
        switch (status) {
            case "fill_suggested":
                return <span className="status-badge fill_suggested">✨ Suggested Fill</span>;
            case "overwrite_conflict":
                return <span className="status-badge overwrite_conflict">Different from Profile</span>;
            case "matches":
                return <span className="status-badge matches">Matches Profile</span>;
            default:
                return <span className="status-badge no_data">Not in Resume</span>;
        }
    };

    return (
        <div className="review-modal-overlay">
            <div className="review-modal-container">
                {/* Header */}
                <div className="review-modal-header">
                    <div>
                        <div className="review-header-title">
                            <FaMagic className="review-spark-icon" />
                            <h2>Resume Information Detected</h2>
                        </div>
                        <p>
                            Review the structured details extracted from your resume. Existing profile data is preserved by default.
                            Select or edit any fields you wish to apply to your profile.
                        </p>
                    </div>
                    <button className="review-close-btn" onClick={onClose} title="Close">
                        <FaTimes />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="review-toolbar">
                    <div className="review-stats">
                        <span className="stat-suggested">
                            ✨ {stats.suggested} empty field{stats.suggested === 1 ? "" : "s"} to fill
                        </span>
                        {stats.conflict > 0 && (
                            <span className="stat-conflict">
                                ⚠️ {stats.conflict} existing field{stats.conflict === 1 ? "" : "s"} differ
                            </span>
                        )}
                    </div>
                    <div className="review-quick-actions">
                        <button className="quick-action-btn" onClick={selectAllSuggested}>
                            Select Suggested
                        </button>
                        <button className="quick-action-btn" onClick={selectAllWithData}>
                            Select All Available
                        </button>
                        <button className="quick-action-btn" onClick={deselectAll}>
                            Deselect All
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="review-modal-body">
                    {errorMsg && (
                        <div style={{
                            padding: "10px 14px",
                            background: "#FEE2E2",
                            border: "1px solid #FCA5A5",
                            color: "#B91C1C",
                            borderRadius: "8px",
                            fontSize: "13px",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px"
                        }}>
                            <FaInfoCircle />
                            {errorMsg}
                        </div>
                    )}

                    {Object.entries(categorizedFields).map(([category, items]) => {
                        if (items.length === 0) return null;

                        return (
                            <div key={category} className="review-category-group">
                                <div className="review-category-title">
                                    {category} Information
                                </div>
                                <div className="review-fields-list">
                                    {items.map((item) => {
                                        const isSelected = Boolean(selectedFields[item.field]);
                                        const isNoData = item.status === "no_data";

                                        return (
                                            <div
                                                key={item.field}
                                                className={`review-field-card ${isSelected ? "selected" : ""}`}
                                            >
                                                <div className="review-field-header">
                                                    <label className="field-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            disabled={isNoData}
                                                            onChange={() => handleCheckboxToggle(item.field)}
                                                        />
                                                        <span>{item.label}</span>
                                                    </label>
                                                    {renderBadge(item.status)}
                                                </div>

                                                <div className="review-field-comparison">
                                                    {/* Current Value */}
                                                    <div className="comparison-box">
                                                        <label>Current in Profile</label>
                                                        <div className={`current-value-text ${!item.current_value ? "empty" : ""}`}>
                                                            {item.current_value || "— (Empty)"}
                                                        </div>
                                                    </div>

                                                    {/* Extracted / Editable Value */}
                                                    <div className="comparison-box">
                                                        <label>Extracted from Resume (Editable)</label>
                                                        {item.field === "about" ? (
                                                            <textarea
                                                                className="extracted-textarea"
                                                                value={editedValues[item.field] || ""}
                                                                placeholder="No summary extracted"
                                                                disabled={isNoData}
                                                                onChange={(e) => handleValueChange(item.field, e.target.value)}
                                                                rows={3}
                                                            />
                                                        ) : (
                                                            <input
                                                                type="text"
                                                                className="extracted-input"
                                                                value={editedValues[item.field] || ""}
                                                                placeholder="Not detected in resume"
                                                                disabled={isNoData}
                                                                onChange={(e) => handleValueChange(item.field, e.target.value)}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer */}
                <div className="review-modal-footer">
                    <button className="review-cancel-btn" onClick={onClose} disabled={isApplying}>
                        Keep Current / Skip
                    </button>
                    <button
                        className="review-apply-btn"
                        onClick={handleApply}
                        disabled={isApplying || stats.selectedCount === 0}
                    >
                        {isApplying ? (
                            "Applying Changes..."
                        ) : (
                            <>
                                <FaCheck />
                                Apply Changes ({stats.selectedCount})
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ResumeReviewModal;

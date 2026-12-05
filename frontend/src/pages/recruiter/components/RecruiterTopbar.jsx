import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBell, FaSearch } from "react-icons/fa";
import { useToast } from "../../../context/ToastContext";
import "../../student/styles/Topbar.css";

const ROUTE_LABELS = {
  "/recruiter/dashboard": "Overview",
  "/recruiter/jobpost": "Job Postings",
  "/recruiter/candidates": "Discover Talent",
  "/recruiter/profile": "Company Profile",
};

function RecruiterTopbar({ title }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const recruiter = JSON.parse(localStorage.getItem("recruiter")) || {};
  const initials = (recruiter.recruiter_name || "R")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const currentLabel = title || ROUTE_LABELS[location.pathname] || "Overview";

  const handleSearch = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate("/recruiter/candidates");
    }
  };

  return (
    <header className="tn-topbar">
      <div className="tn-topbar-breadcrumb">
        <span className="muted">Recruiter space</span>
        <span className="sep">/</span>
        <span className="current">{currentLabel}</span>
      </div>

      <div className="tn-topbar-right">
        <div className="tn-topbar-search">
          <FaSearch size={12} className="search-icon" />
          <input
            type="text"
            placeholder="Search candidates or jobs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        <button
          type="button"
          className="tn-topbar-icon-btn"
          onClick={() => toast.info("No unread recruiter notifications.")}
          aria-label="Notifications"
        >
          <FaBell size={14} />
        </button>

        <div
          className="tn-topbar-profile"
          onClick={() => navigate("/recruiter/profile")}
          title="Company Profile"
        >
          <span className="tn-topbar-avatar">{initials}</span>
          <span className="tn-topbar-name">
            {recruiter.company_name || recruiter.recruiter_name || "Recruiter"}
          </span>
        </div>
      </div>
    </header>
  );
}

export default RecruiterTopbar;

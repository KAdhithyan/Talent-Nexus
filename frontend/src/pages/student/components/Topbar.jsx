import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBell, FaSearch } from "react-icons/fa";
import { useToast } from "../../../context/ToastContext";
import "../styles/Topbar.css";

const ROUTE_LABELS = {
  "/student/dashboard": "Overview",
  "/student/profile": "My Profile",
  "/student/resume": "Resume Intelligence",
  "/student/atsscore": "ATS Analysis",
  "/student/jobs": "Opportunities",
};

function Topbar({ title }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const student = JSON.parse(localStorage.getItem("student")) || {};
  const initials = `${(student.first_name || "S")[0]}${(student.last_name && student.last_name !== "-" ? student.last_name[0] : "")}`.toUpperCase();
  const currentLabel = title || ROUTE_LABELS[location.pathname] || "Overview";

  const handleSearch = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate("/student/jobs");
    }
  };

  return (
    <header className="tn-topbar">
      <div className="tn-topbar-breadcrumb">
        <span className="muted">Student workspace</span>
        <span className="sep">/</span>
        <span className="current">{currentLabel}</span>
      </div>

      <div className="tn-topbar-right">
        <div className="tn-topbar-search">
          <FaSearch size={12} className="search-icon" />
          <input
            type="text"
            placeholder="Search your workspace..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        <button
          type="button"
          className="tn-topbar-icon-btn"
          onClick={() => toast.info("You're all caught up! No new alerts.")}
          aria-label="Notifications"
        >
          <FaBell size={14} />
        </button>

        <div
          className="tn-topbar-profile"
          onClick={() => navigate("/student/profile")}
          title="View Profile"
        >
          <span className="tn-topbar-avatar">{initials}</span>
          <span className="tn-topbar-name">{student.first_name || "Student"}</span>
        </div>
      </div>
    </header>
  );
}

export default Topbar;

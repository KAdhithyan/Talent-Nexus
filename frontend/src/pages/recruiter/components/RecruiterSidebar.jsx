import {
  FaHome,
  FaBriefcase,
  FaUsers,
  FaBuilding,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
} from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";
import Logo from "../../../components/Logo";
import "../../student/styles/Sidebar.css";

function RecruiterSidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const recruiter = JSON.parse(localStorage.getItem("recruiter")) || {};

  const initials = (recruiter.recruiter_name || "R")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("recruiter");
    navigate("/login?role=recruiter");
  };

  return (
    <aside className={`tn-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div>
        {/* Brand Header */}
        <div className="tn-sidebar-top">
          <Logo size="md" to="/recruiter/dashboard" showText={!collapsed} />
          <button
            type="button"
            className="tn-collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <FaChevronRight size={11} /> : <FaChevronLeft size={11} />}
          </button>
        </div>

        {/* Workspace Switcher Pill */}
        {!collapsed && (
          <div className="tn-workspace-pill">
            <span>{recruiter.company_name || "Acme workspace"}</span>
            <FaChevronDown size={10} />
          </div>
        )}

        {/* Section Label */}
        {!collapsed && <div className="tn-sidebar-section">RECRUITER SPACE</div>}

        {/* Nav Menu */}
        <nav className="tn-sidebar-nav">
          <NavLink to="/recruiter/dashboard" className="tn-menu-item">
            <FaHome size={15} />
            {!collapsed && <span>Overview</span>}
          </NavLink>

          <NavLink to="/recruiter/jobpost" className="tn-menu-item">
            <FaBriefcase size={15} />
            {!collapsed && <span>Job Postings</span>}
          </NavLink>

          <NavLink to="/recruiter/candidates" className="tn-menu-item">
            <FaUsers size={15} />
            {!collapsed && <span>Discover Talent</span>}
          </NavLink>

          <NavLink to="/recruiter/profile" className="tn-menu-item">
            <FaBuilding size={15} />
            {!collapsed && <span>Company Profile</span>}
          </NavLink>
        </nav>
      </div>

      {/* Footer Profile + Logout */}
      <div className="tn-sidebar-footer">
        {!collapsed && (
          <div className="tn-sidebar-user">
            <div className="tn-user-avatar">{initials}</div>
            <div className="tn-user-meta">
              <strong>{recruiter.recruiter_name || "Recruiter"}</strong>
              <span>{recruiter.company_name || "Employer workspace"}</span>
            </div>
          </div>
        )}

        <button type="button" className="tn-logout-btn" onClick={handleLogout}>
          <FaSignOutAlt size={14} />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}

export default RecruiterSidebar;

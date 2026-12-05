import {
  FaHome,
  FaUser,
  FaFileAlt,
  FaChartLine,
  FaBriefcase,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
} from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";
import Logo from "../../../components/Logo";
import "../styles/Sidebar.css";

function Sidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("student")) || {};

  const initials = `${(student.first_name || "S")[0]}${(student.last_name && student.last_name !== "-" ? student.last_name[0] : "")}`.toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    navigate("/login?role=student");
  };

  return (
    <aside className={`tn-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div>
        {/* Brand Header */}
        <div className="tn-sidebar-top">
          <Logo size="md" to="/student/dashboard" showText={!collapsed} />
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
            <span>Personal workspace</span>
            <FaChevronDown size={10} />
          </div>
        )}

        {/* Section Label */}
        {!collapsed && <div className="tn-sidebar-section">STUDENT WORKSPACE</div>}

        {/* Navigation Links */}
        <nav className="tn-sidebar-nav">
          <NavLink to="/student/dashboard" className="tn-menu-item">
            <FaHome size={15} />
            {!collapsed && <span>Overview</span>}
          </NavLink>

          <NavLink to="/student/profile" className="tn-menu-item">
            <FaUser size={15} />
            {!collapsed && <span>My Profile</span>}
          </NavLink>

          <NavLink to="/student/resume" className="tn-menu-item">
            <FaFileAlt size={15} />
            {!collapsed && <span>Resume Intelligence</span>}
          </NavLink>

          <NavLink to="/student/atsscore" className="tn-menu-item">
            <FaChartLine size={15} />
            {!collapsed && <span>ATS Analysis</span>}
          </NavLink>

          <NavLink to="/student/jobs" className="tn-menu-item">
            <FaBriefcase size={15} />
            {!collapsed && <span>Opportunities</span>}
          </NavLink>
        </nav>
      </div>

      {/* Footer Profile + Logout */}
      <div className="tn-sidebar-footer">
        {!collapsed && (
          <div className="tn-sidebar-user">
            <div className="tn-user-avatar">{initials}</div>
            <div className="tn-user-meta">
              <strong>
                {student.first_name} {student.last_name !== "-" ? student.last_name : ""}
              </strong>
              <span>{student.email || "Student account"}</span>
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

export default Sidebar;

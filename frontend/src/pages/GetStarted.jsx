import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserGraduate, FaBuilding, FaCheck, FaArrowRight } from "react-icons/fa";
import AuthShell from "../components/AuthShell";

function GetStarted() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("student");

  return (
    <AuthShell>
      <span className="tn-auth-eyebrow">LET'S GET YOU STARTED</span>
      <h2 className="tn-auth-title">What brings you to TalentNexus?</h2>
      <p className="tn-auth-subtitle">
        Choose your role. We'll tailor the experience to what matters to you.
      </p>

      <div className="tn-role-cards">
        {/* Student Role Card */}
        <div
          className={`tn-role-select-card ${selectedRole === "student" ? "selected" : ""}`}
          onClick={() => setSelectedRole("student")}
        >
          <div>
            <div className="tn-role-select-icon">
              <FaUserGraduate size={17} />
            </div>
            <h3>Student</h3>
            <p className="tn-role-select-sub">Build your next chapter.</p>

            <ul className="tn-role-checklist">
              <li>
                <FaCheck size={11} />
                <span>Build your professional profile.</span>
              </li>
              <li>
                <FaCheck size={11} />
                <span>Analyse your resume.</span>
              </li>
              <li>
                <FaCheck size={11} />
                <span>Discover relevant opportunities.</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            className={selectedRole === "student" ? "tn-btn-primary" : "tn-btn-secondary"}
            style={{ width: "100%" }}
            onClick={(e) => {
              e.stopPropagation();
              navigate("/register?role=student");
            }}
          >
            <span>Continue as Student</span>
            <FaArrowRight size={12} />
          </button>
        </div>

        {/* Recruiter Role Card */}
        <div
          className={`tn-role-select-card ${selectedRole === "recruiter" ? "selected" : ""}`}
          onClick={() => setSelectedRole("recruiter")}
        >
          <div>
            <div className="tn-role-select-icon">
              <FaBuilding size={17} />
            </div>
            <h3>Recruiter</h3>
            <p className="tn-role-select-sub">Find your next great hire.</p>

            <ul className="tn-role-checklist">
              <li>
                <FaCheck size={11} />
                <span>Discover qualified candidates.</span>
              </li>
              <li>
                <FaCheck size={11} />
                <span>Analyse candidate profiles.</span>
              </li>
              <li>
                <FaCheck size={11} />
                <span>Find the right talent.</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            className={selectedRole === "recruiter" ? "tn-btn-primary" : "tn-btn-secondary"}
            style={{ width: "100%" }}
            onClick={(e) => {
              e.stopPropagation();
              navigate("/register?role=recruiter");
            }}
          >
            <span>Continue as Recruiter</span>
            <FaArrowRight size={12} />
          </button>
        </div>
      </div>

      <p className="tn-auth-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}

export default GetStarted;

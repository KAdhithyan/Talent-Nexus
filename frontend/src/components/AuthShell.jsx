import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import Logo from "./Logo";
import { useToast } from "../context/ToastContext";
import "../styles/Auth.css";

function AuthShell({ children }) {
  const { toast } = useToast();

  return (
    <div className="tn-auth-split">
      {/* Left Brand Panel (#111D35) */}
      <aside className="tn-auth-left">
        <div className="tn-auth-left-top">
          <Logo dark size="md" to="/" />

          <div className="tn-auth-brand-copy">
            <span className="tn-auth-eyebrow-light">POTENTIAL, MEET POSSIBILITY.</span>
            <h1>The right connection changes everything.</h1>
            <p>
              Discover your strengths. Find your people. Build what comes next.
            </p>
          </div>
        </div>

        {/* Dark Translucent Intelligence Card */}
        <div className="tn-auth-signal-card">
          <div className="tn-auth-signal-header">
            <span className="tn-sparkle">✦</span>
            <span>A clearer picture of potential</span>
          </div>

          <div className="tn-auth-bars">
            <div className="tn-auth-bar-row">
              <div className="tn-auth-bar-labels">
                <span>Skills alignment</span>
                <span>92%</span>
              </div>
              <div className="tn-auth-bar-track">
                <div className="tn-auth-bar-fill" style={{ width: "92%" }} />
              </div>
            </div>

            <div className="tn-auth-bar-row">
              <div className="tn-auth-bar-labels">
                <span>Career interests</span>
                <span>88%</span>
              </div>
              <div className="tn-auth-bar-track">
                <div className="tn-auth-bar-fill" style={{ width: "88%" }} />
              </div>
            </div>

            <div className="tn-auth-bar-row">
              <div className="tn-auth-bar-labels">
                <span>Role compatibility</span>
                <span>96%</span>
              </div>
              <div className="tn-auth-bar-track">
                <div className="tn-auth-bar-fill green" style={{ width: "96%" }} />
              </div>
            </div>
          </div>

          <div className="tn-auth-signal-footer">
            <span>More than a keyword match.</span>
            <strong>96%</strong>
          </div>
        </div>
      </aside>

      {/* Right Form Panel (#FFFFFF) */}
      <main className="tn-auth-right">
        <div className="tn-auth-right-topbar">
          <Link to="/" className="tn-back-link">
            <FaArrowLeft size={12} />
            <span>Back to home</span>
          </Link>
          <div className="tn-help-link">
            <span>Need help? </span>
            <button
              type="button"
              onClick={() =>
                toast.info("Support is available at support@talentnexus.ai")
              }
            >
              Contact us
            </button>
          </div>
        </div>

        <div className="tn-auth-form-container">{children}</div>
      </main>
    </div>
  );
}

export default AuthShell;

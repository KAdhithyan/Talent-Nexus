import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEye, FaEyeSlash, FaArrowRight, FaGoogle } from "react-icons/fa";
import api from "../api/api";
import AuthShell from "../components/AuthShell";
import { useToast } from "../context/ToastContext";

function Login() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const initialRole = searchParams.get("role") === "recruiter" ? "recruiter" : "student";
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setSearchParams({ role: nextRole });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      if (role === "student") {
        const response = await api.post("/student/login", { email, password });

        toast.success(response.data.message || "Welcome back!");
        localStorage.setItem("token", response.data.access_token);
        localStorage.setItem("student", JSON.stringify(response.data.student));

        setTimeout(() => {
          navigate("/student/dashboard");
        }, 300);
      } else {
        const response = await api.post("/recruiter/login", { email, password });

        toast.success(response.data.message || "Welcome back!");
        localStorage.setItem("token", response.data.access_token);
        localStorage.setItem("recruiter", JSON.stringify(response.data.recruiter));

        setTimeout(() => {
          navigate("/recruiter/dashboard");
        }, 300);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <span className="tn-auth-eyebrow">WELCOME TO TALENTNEXUS</span>
      <h2 className="tn-auth-title">Welcome back.</h2>
      <p className="tn-auth-subtitle">
        Log in to continue your next chapter.
      </p>

      {/* Role Tabs */}
      <div className="tn-role-tabs" role="tablist">
        <button
          type="button"
          className={`tn-role-tab ${role === "student" ? "active" : ""}`}
          onClick={() => handleRoleSwitch("student")}
        >
          Student
        </button>
        <button
          type="button"
          className={`tn-role-tab ${role === "recruiter" ? "active" : ""}`}
          onClick={() => handleRoleSwitch("recruiter")}
        >
          Recruiter
        </button>
      </div>

      {/* Continue with Google */}
      <button
        type="button"
        className="tn-google-btn"
        onClick={() =>
          toast.info("Google SSO is coming soon. Please log in with your email and password.")
        }
      >
        <FaGoogle size={15} style={{ color: "#4F46E5" }} />
        <span>Continue with Google</span>
      </button>

      <div className="tn-auth-divider">or log in with email</div>

      <form className="tn-form" onSubmit={handleLogin}>
        <div className="tn-field">
          <label htmlFor="login-email">
            {role === "student" ? "Email address" : "Work email"}
          </label>
          <input
            id="login-email"
            type="email"
            placeholder={role === "student" ? "you@example.com" : "you@company.com"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="tn-field">
          <label htmlFor="login-password">Password</label>
          <div className="tn-input-wrap">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              className="has-eye"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="tn-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
            </button>
          </div>
        </div>

        <div className="tn-form-options">
          <label className="tn-checkbox-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            className="tn-forgot-link"
            onClick={() =>
              toast.info("Password recovery instructions will be sent to your registered email.")
            }
          >
            Forgot password?
          </button>
        </div>

        <button type="submit" className="tn-submit-btn" disabled={loading}>
          <span>
            {loading
              ? "Authenticating..."
              : role === "student"
              ? "Log in as Student"
              : "Log in as Recruiter"}
          </span>
          {!loading && <FaArrowRight size={12} />}
        </button>
      </form>

      <p className="tn-auth-footer">
        Don't have an account?{" "}
        <Link to="/get-started">Get started</Link>
      </p>
    </AuthShell>
  );
}

export default Login;

import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEye, FaEyeSlash, FaArrowRight } from "react-icons/fa";
import api from "../api/api";
import AuthShell from "../components/AuthShell";
import { useToast } from "../context/ToastContext";

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const role = searchParams.get("role") === "recruiter" ? "recruiter" : "student";

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    graduationYear: "",
    company: "",
    designation: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      toast.warning("Password should be at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match. Please verify your passwords.");
      return;
    }

    const trimmedName = formData.fullName.trim();
    if (!trimmedName) {
      toast.warning("Please enter your full name.");
      return;
    }

    const nameParts = trimmedName.split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "-";

    try {
      setLoading(true);

      if (role === "student") {
        const res = await api.post("/student/register", {
          first_name: firstName,
          last_name: lastName,
          email: formData.email.trim(),
          password: formData.password,
          college: formData.college.trim() || null,
          graduation_year: formData.graduationYear || null,
        });

        toast.success(res.data.message || "Student account created!");
        setTimeout(() => {
          navigate("/login?role=student");
        }, 500);
      } else {
        const res = await api.post("/recruiter/register", {
          company_name: formData.company.trim(),
          recruiter_name: trimmedName,
          designation: formData.designation.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });

        toast.success(res.data.message || "Recruiter account created!");
        setTimeout(() => {
          navigate("/login?role=recruiter");
        }, 500);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <span className="tn-auth-eyebrow">CREATE YOUR ACCOUNT</span>

      {role === "student" ? (
        <>
          <h2 className="tn-auth-title">Your potential starts here.</h2>
          <p className="tn-auth-subtitle">
            Build your profile. Discover what's possible.
          </p>
        </>
      ) : (
        <>
          <h2 className="tn-auth-title">Your next great hire starts here.</h2>
          <p className="tn-auth-subtitle">
            Create your workspace and discover the right talent.
          </p>
        </>
      )}

      <div className="tn-role-pill-row">
        <span className="tn-role-pill">
          <span className="tn-role-pill-dot" />
          {role === "student" ? "Student account" : "Recruiter account"}
        </span>
        <Link to="/get-started" className="tn-change-role-link">
          Change role
        </Link>
      </div>

      <form className="tn-form" onSubmit={handleSubmit}>
        <div className="tn-field">
          <label htmlFor="reg-fullname">Full name</label>
          <input
            id="reg-fullname"
            type="text"
            name="fullName"
            placeholder="Alex Morgan"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="tn-field">
          <label htmlFor="reg-email">
            {role === "student" ? "Email" : "Work email"}
          </label>
          <input
            id="reg-email"
            type="email"
            name="email"
            placeholder={
              role === "student" ? "you@example.com" : "you@company.com"
            }
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        {role === "recruiter" && (
          <div className="tn-form-grid-2">
            <div className="tn-field">
              <label htmlFor="reg-company">Company name</label>
              <input
                id="reg-company"
                type="text"
                name="company"
                placeholder="Your company"
                value={formData.company}
                onChange={handleChange}
                required
              />
            </div>

            <div className="tn-field">
              <label htmlFor="reg-designation">Job title</label>
              <input
                id="reg-designation"
                type="text"
                name="designation"
                placeholder="Your job title"
                value={formData.designation}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        )}

        <div className="tn-form-grid-2">
          <div className="tn-field">
            <label htmlFor="reg-password">Password</label>
            <div className="tn-input-wrap">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                name="password"
                className="has-eye"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="tn-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            </div>
          </div>

          <div className="tn-field">
            <label htmlFor="reg-confirm">Confirm password</label>
            <div className="tn-input-wrap">
              <input
                id="reg-confirm"
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                className="has-eye"
                placeholder="Repeat your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="tn-eye-btn"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            </div>
          </div>
        </div>

        {role === "student" && (
          <div className="tn-form-grid-2">
            <div className="tn-field">
              <label htmlFor="reg-college">College/University</label>
              <input
                id="reg-college"
                type="text"
                name="college"
                placeholder="Your college or university"
                value={formData.college}
                onChange={handleChange}
              />
            </div>

            <div className="tn-field">
              <label htmlFor="reg-gradyear">Graduation year</label>
              <select
                id="reg-gradyear"
                name="graduationYear"
                value={formData.graduationYear}
                onChange={handleChange}
              >
                <option value="">Select year</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
              </select>
            </div>
          </div>
        )}

        <p className="tn-helper-text">
          Use at least 8 characters, including a number and a symbol.
        </p>

        <button type="submit" className="tn-submit-btn" disabled={loading}>
          <span>
            {loading
              ? "Creating account..."
              : role === "student"
              ? "Create student account"
              : "Create recruiter account"}
          </span>
          {!loading && <FaArrowRight size={12} />}
        </button>
      </form>

      <p className="tn-auth-footer">
        Already have an account?{" "}
        <Link to={`/login?role=${role}`}>Log in</Link>
      </p>
    </AuthShell>
  );
}

export default Register;

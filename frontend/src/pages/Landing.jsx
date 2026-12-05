import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaChevronDown,
  FaFileAlt,
  FaChartLine,
  FaBriefcase,
  FaUserTie,
  FaCheckCircle,
  FaShieldAlt,
} from "react-icons/fa";
import Logo from "../components/Logo";
import "../styles/Landing.css";

function Landing() {
  return (
    <div className="tn-landing">
      {/* Top Navbar */}
      <header className="tn-landing-nav">
        <div className="tn-landing-nav-inner">
          <Logo size="md" to="/" />

          <nav className="tn-landing-links">
            <a href="#top" className="active">
              Home
            </a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </nav>

          <div className="tn-landing-actions">
            <Link to="/login" className="tn-nav-login">
              Login
            </Link>
            <Link to="/get-started" className="tn-btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="tn-hero-section">
        <div className="tn-hero-inner">
          {/* Left Marketing Copy */}
          <div className="tn-hero-left">
            <span className="tn-hero-pill">
              <span className="tn-hero-pill-dot" />
              AI-POWERED TALENT INTELLIGENCE
            </span>

            <h1 className="tn-hero-title">
              Discover Talent.
              <br />
              Unlock Potential.
            </h1>

            <p className="tn-hero-subtitle">
              An intelligent talent platform connecting skilled students with the
              right opportunities through AI-powered insights, smarter matching
              and data-driven recruitment.
            </p>

            <div className="tn-hero-ctas">
              <Link to="/get-started" className="tn-btn-primary tn-btn-lg">
                <span>Get Started</span>
                <FaArrowRight size={13} />
              </Link>
              <a href="#features" className="tn-btn-secondary tn-btn-lg">
                Explore Platform
              </a>
            </div>

            <p className="tn-hero-footnote">
              Built for ambitious students. Designed for thoughtful hiring.
            </p>
          </div>

          {/* Right Browser Window Dashboard Preview Mockup */}
          <div className="tn-hero-right">
            <div className="tn-mockup-window">
              {/* Browser Chrome */}
              <div className="tn-mockup-chrome">
                <div className="tn-mockup-dots">
                  <span className="dot-red" />
                  <span className="dot-amber" />
                  <span className="dot-green" />
                </div>
                <div className="tn-mockup-url">
                  app.talentnexus.com / overview
                </div>
              </div>

              {/* App Body */}
              <div className="tn-mockup-body">
                {/* Mini Sidebar */}
                <div className="tn-mockup-sidebar">
                  <div className="tn-mockup-logo">
                    <Logo size="sm" to={null} />
                  </div>
                  <div className="tn-mockup-ws">ACME WORKSPACE</div>

                  <div className="tn-mockup-nav">
                    <span className="active">Overview</span>
                    <span>Discover talent</span>
                    <span>Hiring pipeline</span>
                    <span>Job postings</span>
                    <span>Talent insights</span>
                    <span>Settings &amp; help</span>
                  </div>
                </div>

                {/* Main Preview Area */}
                <div className="tn-mockup-main">
                  <div className="tn-mockup-header">
                    <div>
                      <h4>Recruiting overview</h4>
                      <p>Potential, meet possibility.</p>
                    </div>
                    <span className="tn-mockup-dropdown">
                      Last 30 days <FaChevronDown size={9} />
                    </span>
                  </div>

                  {/* 3 KPI Cards */}
                  <div className="tn-mockup-kpis">
                    <div className="tn-mockup-kpi">
                      <span className="label">Candidates</span>
                      <strong>1,284</strong>
                      <span className="delta">↑ 18.6% this month</span>
                    </div>
                    <div className="tn-mockup-kpi">
                      <span className="label">AI matches</span>
                      <strong>342</strong>
                      <span className="delta">↑ 24.2% this month</span>
                    </div>
                    <div className="tn-mockup-kpi">
                      <span className="label">Interviews</span>
                      <strong>48</strong>
                      <span className="delta">↑ 12.4% this month</span>
                    </div>
                  </div>

                  {/* Line Chart Card */}
                  <div className="tn-mockup-chart-card">
                    <div className="tn-mockup-chart-top">
                      <span>Talent pipeline</span>
                      <span className="legend">
                        <i /> Qualified candidates
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 360 88"
                      className="tn-mockup-svg"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id="tnAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,70 C45,66 75,54 115,48 C155,42 185,50 225,32 C265,16 310,18 360,8 L360,88 L0,88 Z"
                        fill="url(#tnAreaGrad)"
                      />
                      <path
                        d="M0,70 C45,66 75,54 115,48 C155,42 185,50 225,32 C265,16 310,18 360,8"
                        fill="none"
                        stroke="#4F46E5"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="tn-mockup-xaxis">
                      <span>Nov 1</span>
                      <span>Nov 8</span>
                      <span>Nov 15</span>
                      <span>Nov 24</span>
                    </div>
                  </div>

                  {/* Top Matches Card */}
                  <div className="tn-mockup-matches">
                    <div className="tn-mockup-matches-top">
                      <span>Top matches for Product Designer</span>
                      <span className="view-all">View all →</span>
                    </div>

                    <div className="tn-mockup-match-row">
                      <div className="tn-mockup-person">
                        <span className="avatar">AM</span>
                        <div>
                          <strong>Alex Morgan</strong>
                          <span>Product design · UC San Diego</span>
                        </div>
                      </div>
                      <span className="tn-badge-match">96% match</span>
                    </div>

                    <div className="tn-mockup-match-row">
                      <div className="tn-mockup-person">
                        <span className="avatar alt">SR</span>
                        <div>
                          <strong>Sam Rivera</strong>
                          <span>UX research · Northeastern</span>
                        </div>
                      </div>
                      <span className="tn-badge-match">94% match</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="tn-section-white">
        <div className="tn-container">
          <div className="tn-section-head">
            <span className="tn-auth-eyebrow">PLATFORM CAPABILITIES</span>
            <h2>Built for clarity on both sides of hiring.</h2>
            <p>
              From structured resume intelligence to precision candidate ranking,
              every workflow is designed around signal over noise.
            </p>
          </div>

          <div className="tn-feature-grid">
            <div className="tn-feature-card">
              <div className="tn-feature-icon">
                <FaFileAlt size={18} />
              </div>
              <h3>Resume Intelligence</h3>
              <p>
                Automatically extract skills, education, and project impact from
                PDF or DOCX resumes without overwriting your manual edits.
              </p>
            </div>

            <div className="tn-feature-card">
              <div className="tn-feature-icon">
                <FaChartLine size={18} />
              </div>
              <h3>Transparent ATS Scoring</h3>
              <p>
                Receive a 0–100 score with 5-category breakdowns, missing
                keywords, and prioritized steps to stand out.
              </p>
            </div>

            <div className="tn-feature-card">
              <div className="tn-feature-icon">
                <FaBriefcase size={18} />
              </div>
              <h3>Smart Opportunity Matching</h3>
              <p>
                Students discover roles aligned with their verified skills and
                career trajectory, with real-time match percentages.
              </p>
            </div>

            <div className="tn-feature-card">
              <div className="tn-feature-icon">
                <FaUserTie size={18} />
              </div>
              <h3>Recruiter Hiring Pipeline</h3>
              <p>
                Publish roles, search talent by skills or university, review
                resumes inline, and shortlist candidates effortlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="tn-section-bg">
        <div className="tn-container">
          <div className="tn-section-head">
            <span className="tn-auth-eyebrow">HOW IT WORKS</span>
            <h2>From profile to offer in three focused steps.</h2>
          </div>

          <div className="tn-steps-grid">
            <div className="tn-step-card">
              <span className="tn-step-num">01</span>
              <h3>Create your workspace</h3>
              <p>
                Sign up as a Student or Recruiter. Students can build their
                profile manually or let AI parse their resume in seconds.
              </p>
            </div>
            <div className="tn-step-card">
              <span className="tn-step-num">02</span>
              <h3>Unlock AI intelligence</h3>
              <p>
                Benchmark resume quality with ATS insights, uncover skill gaps,
                and match candidates against real job requirements.
              </p>
            </div>
            <div className="tn-step-card">
              <span className="tn-step-num">03</span>
              <h3>Connect &amp; hire</h3>
              <p>
                Apply to curated roles or manage your hiring pipeline with
                transparent status tracking from application to shortlist.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About / Dual CTA */}
      <section id="about" className="tn-section-white">
        <div className="tn-container">
          <div className="tn-cta-banner">
            <div>
              <span className="tn-auth-eyebrow-light">INDIGO INTELLIGENCE. HUMAN POTENTIAL.</span>
              <h2>Ready to discover what comes next?</h2>
              <p>
                Join TalentNexus as an ambitious student or a forward-thinking
                hiring team.
              </p>
            </div>
            <div className="tn-cta-banner-actions">
              <Link to="/get-started" className="tn-btn-primary tn-btn-lg">
                Get Started <FaArrowRight size={13} />
              </Link>
              <Link to="/login" className="tn-btn-secondary tn-btn-lg">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="tn-landing-footer">
        <div className="tn-container tn-footer-inner">
          <div className="tn-footer-brand">
            <Logo size="sm" to="/" />
            <span>Indigo intelligence. Human potential.</span>
          </div>

          <div className="tn-footer-links">
            <Link to="/login?role=student">Student Login</Link>
            <Link to="/login?role=recruiter">Recruiter Login</Link>
            <Link to="/admin/dashboard" className="tn-footer-admin">
              <FaShieldAlt size={12} /> Admin Governance
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;

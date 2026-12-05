import { Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import GetStarted from "./pages/GetStarted";
import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/student/Dashboard";
import StudentProfile from "./pages/student/Profile";
import StudentResume from "./pages/student/Resume";
import StudentJobs from "./pages/student/Jobs";
import StudentATSScore from "./pages/student/ATSScore";

import RecruiterDashboard from "./pages/recruiter/Dashboard";
import RecruiterProfile from "./pages/recruiter/Profile";
import RecruiterJobPost from "./pages/recruiter/JobPost";
import RecruiterCandidates from "./pages/recruiter/Candidates";
import AdminDashboard from "./pages/admin/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import { ToastProvider } from "./context/ToastContext";

function App() {
  return (
    <ToastProvider>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/get-started" element={<GetStarted />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/profile"
          element={
            <ProtectedRoute>
              <StudentProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/resume"
          element={
            <ProtectedRoute>
              <StudentResume />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/jobs"
          element={
            <ProtectedRoute>
              <StudentJobs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/atsscore"
          element={
            <ProtectedRoute>
              <StudentATSScore />
            </ProtectedRoute>
          }
        />

        {/* Recruiter */}
        <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
        <Route path="/recruiter/profile" element={<RecruiterProfile />} />
        <Route path="/recruiter/jobpost" element={<RecruiterJobPost />} />
        <Route path="/recruiter/candidates" element={<RecruiterCandidates />} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </ToastProvider>
  );
}

export default App;
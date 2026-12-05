import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login?role=student" replace />;
    }

    return children;
}

export default ProtectedRoute;
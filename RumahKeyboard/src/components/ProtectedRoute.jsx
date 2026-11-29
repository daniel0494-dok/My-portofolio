import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const isAdminAuthenticated = localStorage.getItem("rk_admin_auth") === "true";

  if (!isAdminAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

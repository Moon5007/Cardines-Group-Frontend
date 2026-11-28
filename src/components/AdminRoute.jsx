import { Navigate, useLocation } from "react-router-dom";
import { getToken, getUser } from "../utils/authStorage";

export default function AdminRoute({ children }) {
  const location = useLocation();
  const user = getUser();
  const token = getToken();

  // Not logged in -> go to login
  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Logged in but not an admin -> go to the user home page
  if (user.role !== "admin") return <Navigate to="/" replace />;

  return children;
}
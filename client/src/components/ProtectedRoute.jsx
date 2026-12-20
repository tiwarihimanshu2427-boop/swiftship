
import { Navigate, Outlet } from "react-router-dom";
import { getToken, getUser } from "../services/api";

export default function ProtectedRoute() {
  const token = getToken();
  const user = getUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "USER") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

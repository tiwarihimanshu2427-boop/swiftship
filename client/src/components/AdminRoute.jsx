
import { Navigate, Outlet } from "react-router-dom";
import { getAdminToken, getAdminUser } from "../services/api";

export default function AdminRoute() {
  const token = getAdminToken();
  const user = getAdminUser();

  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user.role !== "ADMIN") {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

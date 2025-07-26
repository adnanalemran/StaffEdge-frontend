import { Navigate } from "react-router";

export default function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("token");

  if (!token) {
    // If token does not exist, redirect to /signin
    return <Navigate to="/signin" replace />;
  }

  // Otherwise, render the protected page
  return <>{children}</>;
}

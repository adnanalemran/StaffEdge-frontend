import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../../provider/AuthProvider";

const PrivateRoute = () => {
  const auth = useContext(AuthContext);
  if (auth?.loading) return null; // Optionally, show a loading spinner
  if (!auth?.user) {
    return <Navigate to="/signin" replace />;
  }
  return <Outlet />;
};

export default PrivateRoute; 
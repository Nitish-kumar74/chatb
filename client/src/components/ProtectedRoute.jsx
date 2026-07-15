import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const FullScreenLoader = () => (
  <div className="h-screen w-screen flex items-center justify-center animated-gradient-bg">
    <div className="w-14 h-14 border-4 border-white/30 border-t-white rounded-full animate-spin" />
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;

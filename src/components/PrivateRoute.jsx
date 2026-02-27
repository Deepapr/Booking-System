import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function PrivateRoute({ children, roles }) {
    const { user, loading } = useAuth();

    // still verifying authentication state
    if (loading) return <p>Loading...</p>;

    if (!user) return <Navigate to="/" />;

    if (roles && !roles.includes(user.role.name)) {
        return <Navigate to="/dashboard" />;
    }

    return children;
}
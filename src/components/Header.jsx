import { useAuth } from "../auth/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import "../styles/header.css";

export default function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = (e) => {
        e.preventDefault();
        e.stopPropagation();
        logout();
        navigate("/");
    };

    if (!user) return null;

    return (
        <header className="app-header">
            <div className="header-container">
                <div className="header-brand">
                    <h1>📚 Booking System</h1>
                </div>

                <nav className="header-nav">
                    <ul>
                        <li><Link to="/dashboard">📊 Dashboard</Link></li>
                        <li><Link to="/bookings">📋 Bookings</Link></li>
                        {user?.role?.name === "super_admin" && (
                            <>
                                <li><Link to="/organizations">🏢 Organizations</Link></li>
                            </>
                        )}
                        {user?.role?.name === "org_admin" && (
                            <li><Link to="/services">🛠️ Services</Link></li>
                        )}
                    </ul>
                </nav>

                <div className="header-user">
                    <div className="user-info">
                        <span className="user-email">{user?.email}</span>
                        <span className="user-role">
                            {user?.role?.name === "super_admin" && "🔐 Super Admin"}
                            {user?.role?.name === "org_admin" && "👔 Org Admin"}
                            {user?.role?.name === "staff" && "👤 Staff"}
                        </span>
                    </div>
                    <button onClick={handleLogout} className="btn-logout" type="button">
                        🚪 Logout
                    </button>
                </div>
            </div>
        </header>
    );
}

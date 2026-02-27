import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement } from "chart.js";
import "./pages.css";

ChartJS.register(CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
    const { user } = useAuth();
    const isSuperAdmin = user?.role?.name === "super_admin";
    const [data, setData] = useState(null);
    const [platformStats, setPlatformStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get("/dashboard");
                setData(res.data);

                if (isSuperAdmin) {
                    try {
                        const statsRes = await api.get("/platform-stats");
                        setPlatformStats(statsRes.data);
                    } catch (e) {
                        console.error("Platform stats error", e);
                    }
                }
                setError(null);
            } catch (err) {
                console.error("Dashboard error:", err);
                setData({
                    stats: { total_bookings: 0 },
                    chart: [
                        { status: "Pending", total: 0 },
                        { status: "Confirmed", total: 0 },
                        { status: "Completed", total: 0 },
                    ],
                });
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [isSuperAdmin]);

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="page-container dashboard-container">
            <div className="page-header">
                <h2> {isSuperAdmin ? "Platform" : "Organization"} Dashboard</h2>
                <p>{user?.email} ({user?.role?.name})</p>
            </div>

            {error && <div className="error-message"> {error}</div>}

            {isSuperAdmin && platformStats && (
                <>
                    <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}> Platform Statistics</h3>
                    <div className="stats">
                        <div className="stat-card" style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}>
                            <h3>Organizations</h3>
                            <div className="value">{platformStats?.total_organizations || 0}</div>
                        </div>
                        <div className="stat-card" style={{ background: "linear-gradient(135deg, #f093fb, #f5576c)" }}>
                            <h3>Active</h3>
                            <div className="value">{platformStats?.active_organizations || 0}</div>
                        </div>
                        <div className="stat-card" style={{ background: "linear-gradient(135deg, #4facfe, #00f2fe)" }}>
                            <h3>Blocked </h3>
                            <div className="value">{platformStats?.blocked_organizations || 0}</div>
                        </div>
                        <div className="stat-card" style={{ background: "linear-gradient(135deg, #fa709a, #fee140)" }}>
                            <h3>Users</h3>
                            <div className="value">{platformStats?.total_users || 0}</div>
                        </div>
                        <div className="stat-card" style={{ background: "linear-gradient(135deg, #30cfd0, #330867)" }}>
                            <h3>Staff</h3>
                            <div className="value">{platformStats?.total_staff || 0}</div>
                        </div>
                    </div>
                </>
            )}

            <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}> Booking Metrics</h3>
            <div className="stats">
                <div className="stat-card">
                    <h3>Total</h3>
                    <div className="value">{data?.stats?.total_bookings || 0}</div>
                </div>
                <div className="stat-card">
                    <h3>Pending </h3>
                    <div className="value">{data?.chart?.find(c => c.status === "Pending")?.total || 0}</div>
                </div>
                <div className="stat-card">
                    <h3>Confirmed </h3>
                    <div className="value">{data?.chart?.find(c => c.status === "Confirmed")?.total || 0}</div>
                </div>
                <div className="stat-card">
                    <h3>Completed </h3>
                    <div className="value">{data?.chart?.find(c => c.status === "Completed")?.total || 0}</div>
                </div>
            </div>

            <div className="chart-container" style={{ marginTop:"2rem" }}>
                <h3> Status Distribution</h3>
                {data?.chart && data.chart.length > 0 ? (
                    <Bar
                        data={{
                            labels: data.chart.map(c => c.status),
                            datasets: [{label: "Count", data: data.chart.map(c => c.total), backgroundColor: ["#667eea", "#764ba2", "#f093fb"]}],
                        }}
                        options={{ responsive: true, scales: { y: { beginAtZero: true } } }}
                    />
                ) : (
                    <p>No data</p>
                )}
            </div>
        </div>
    );
}

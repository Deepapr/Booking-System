import { useEffect, useState } from "react";
import api from "../api/axios";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement } from "chart.js";
import "./pages.css";

ChartJS.register(CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get("/dashboard").then((res) => {
            setData(res.data);
        });
    }, []);

    if (!data) return <p>Loading...</p>;

    const chartData = {
        labels: data.chart.map((c) => c.status),
        datasets: [
            {
                label: "Bookings",
                data: data.chart.map((c) => c.total),
            },
        ],
    };

    return (
        <div className="page-container dashboard-container">
            <div className="page-header">
                <h2>📊 Dashboard</h2>
            </div>

            <div className="stats">
                <div className="stat-card">
                    <h3>Total Bookings</h3>
                    <div className="value">{data.stats.total_bookings}</div>
                </div>
            </div>

            <div className="chart-container">
                <h3>Bookings Overview</h3>
                <Bar data={chartData} />
            </div>
        </div>
    );
}
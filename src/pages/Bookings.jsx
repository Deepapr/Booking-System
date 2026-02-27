import { useEffect, useState } from "react";
import api from "../api/axios";
import "./pages.css";

export default function Bookings() {
    const [bookings, setBookings] = useState([]);

    useEffect(() => {
        api.get("/bookings").then((res) => {
            setBookings(res.data);
        });
    }, []);

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>📅 Bookings</h2>
            </div>

            {bookings.length === 0 ? (
                <div className="empty-state">
                    <p>No bookings found</p>
                </div>
            ) : (
                <div className="list-container">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="list-item">
                            <h4>{booking.service.name}</h4>
                            <div className="list-item-meta">
                                <p><strong>Staff:</strong> {booking.staff.name}</p>
                                <p>
                                    <strong>Status:</strong>{" "}
                                    <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                                        {booking.status}
                                    </span>
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
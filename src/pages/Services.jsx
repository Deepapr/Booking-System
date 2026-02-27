import { useEffect, useState } from "react";
import api from "../api/axios";
import "./pages.css";

export default function Services() {
    const [services, setServices] = useState([]);
    const [name, setName] = useState("");

    const loadServices = async () => {
        try {
            const res = await api.get("/services");
            setServices(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        let mounted = true;

        const fetchData = async () => {
            try {
                const res = await api.get("/services");

                if (mounted) {
                    setServices(res.data);
                }
            } catch (error) {
                console.error(error);
            }
        };

        fetchData();

        return () => {
            mounted = false;
        };
    }, []);

    const createService = async (e) => {
        e.preventDefault();

        try {
            await api.post("/services", { name });
            setName("");
            await loadServices();
        } catch (error) {
            console.error(error.response?.data);
        }
    };

    const toggleStatus = async (service) => {
        try {
            await api.put(`/services/${service.id}`, {
                is_active: !service.is_active,
            });

            await loadServices();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>🛠️ Services</h2>
            </div>

            <div className="form-container">
                <form onSubmit={createService} className="form-group">
                    <input
                        type="text"
                        placeholder="Service Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <button type="submit" className="btn-primary">
                        Create Service
                    </button>
                </form>
            </div>

            <div className="table-container">
                {services.length === 0 ? (
                    <div className="empty-state">
                        <p>No services found</p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {services.map((service) => (
                                <tr key={service.id}>
                                    <td>{service.id}</td>
                                    <td>{service.name}</td>
                                    <td>
                                        <span className={`status-badge ${service.is_active ? "status-active" : "status-inactive"}`}>
                                            {service.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => toggleStatus(service)}
                                            className={service.is_active ? "btn-danger" : "btn-success"}
                                        >
                                            {service.is_active
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
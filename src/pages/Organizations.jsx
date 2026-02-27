import { useEffect, useState } from "react";
import api from "../api/axios";
import "./pages.css";

export default function Organizations() {
    const [organizations, setOrganizations] = useState([]);
    const [name, setName] = useState("");

    const loadOrganizations = async () => {
        try {
            const res = await api.get("/organizations");
            setOrganizations(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        let mounted = true;

        const fetchData = async () => {
            try {
                const res = await api.get("/organizations");

                if (mounted) {
                    setOrganizations(res.data);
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

    const createOrganization = async (e) => {
        e.preventDefault();

        try {
            await api.post("/organizations", { name });
            setName("");
            await loadOrganizations();
        } catch (error) {
            console.error(error.response?.data);
        }
    };

    const toggleStatus = async (org) => {
        try {
            await api.put(`/organizations/${org.id}`, {
                is_active: !org.is_active,
            });

            await loadOrganizations();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>🏢 Organizations</h2>
            </div>

            <div className="form-container">
                <form onSubmit={createOrganization} className="form-group">
                    <input
                        type="text"
                        placeholder="Organization Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <button type="submit" className="btn-primary">
                        Create Organization
                    </button>
                </form>
            </div>

            <div className="table-container">
                {organizations.length === 0 ? (
                    <div className="empty-state">
                        <p>No organizations found</p>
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
                            {organizations.map((org) => (
                                <tr key={org.id}>
                                    <td>{org.id}</td>
                                    <td>{org.name}</td>
                                    <td>
                                        <span className={`status-badge ${org.is_active ? "status-active" : "status-inactive"}`}>
                                            {org.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => toggleStatus(org)}
                                            className={org.is_active ? "btn-danger" : "btn-success"}
                                        >
                                            {org.is_active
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
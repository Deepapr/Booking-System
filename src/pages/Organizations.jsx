import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import "./pages.css";

export default function Organizations() {
    const { user } = useAuth();

    const [organizations, setOrganizations] = useState([]);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");

    // ------------------------------
    // Load Organizations
    // ------------------------------
    const loadOrganizations = async () => {
        try {
            const res = await api.get("/organizations");
            setOrganizations(res.data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Failed to load organizations");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            await loadOrganizations();
        };

        fetchData();
    }, []);

    // ------------------------------
    // Create or Update
    // ------------------------------
    const createOrganization = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/organizations/${editingId}`, {
                    name,
                    email,
                    phone,
                });
            } else {
                await api.post("/organizations", {
                    name,
                    email,
                    phone,
                });
            }

            setName("");
            setEmail("");
            setPhone("");
            setEditingId(null);
            setError(null);
            setSuccess(editingId ? "Organization updated successfully!" : "Organization created successfully!");
            setTimeout(() => setSuccess(null), 3000);
            await loadOrganizations();
        } catch (err) {
            console.error(err.response?.data);
            setError(
                editingId
                    ? "Failed to update organization"
                    : "Failed to create organization"
            );
        }
    };

    // ------------------------------
    // Toggle Active Status
    // ------------------------------
    const toggleStatus = async (org) => {
        try {
            await api.put(`/organizations/${org.id}`, {
                is_active: !org.is_active,
            });
            setError(null);
            await loadOrganizations();
        } catch (err) {
            console.error(err);
            setError("Failed to toggle organization status");
        }
    };

    // ------------------------------
    // Block / Unblock
    // ------------------------------
    const blockOrganization = async (org) => {
        try {
            await api.put(`/organizations/${org.id}/block`, {
                is_blocked: !org.is_blocked,
            });
            setError(null);
            setSuccess(org.is_blocked ? "Organization unblocked!" : "Organization blocked!");
            setTimeout(() => setSuccess(null), 2000);
            await loadOrganizations();
        } catch (err) {
            console.error(err);
            setError("Failed to update block status");
        }
    };

    // ------------------------------
    // Delete
    // ------------------------------
    const deleteOrganization = async (id) => {
        if (!window.confirm("Are you sure you want to delete this organization?")) return;

        try {
            await api.delete(`/organizations/${id}`);
            setError(null);
            setSuccess("Organization deleted successfully!");
            setTimeout(() => setSuccess(null), 2000);
            await loadOrganizations();
        } catch (err) {
            console.error(err);
            setError("Failed to delete organization");
        }
    };

    // ------------------------------
    // Edit Mode
    // ------------------------------
    const editOrganization = (org) => {
        setError(null);
        setSuccess(null);
        setEditingId(org.id);
        setName(org.name);
        setEmail(org.email || "");
        setPhone(org.phone || "");
    };

    const cancelEdit = () => {
        setEditingId(null);
        setName("");
        setEmail("");
        setPhone("");
    };

    // ------------------------------
    // Filter + Search
    // ------------------------------
    const filteredOrgs = organizations.filter((org) => {
        const matchesSearch =
            org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (org.email &&
                org.email.toLowerCase().includes(searchTerm.toLowerCase()));

        if (filterStatus === "active") {
            return matchesSearch && org.is_active && !org.is_blocked;
        }

        if (filterStatus === "blocked") {
            return matchesSearch && org.is_blocked;
        }

        return matchesSearch;
    });

    // ------------------------------
    // Render
    // ------------------------------
    return (
        <div className="page-container">
            <div className="page-header">
                <h2>🏢 Organizations Management</h2>
                <p>Super Admin Control Panel</p>
            </div>

            {error && <div className="error-message">⚠️ {error}</div>}

            {success && <div className="success-message">✅ {success}</div>}

            <div className="form-container">
                <h3>
                    {editingId
                        ? "Edit Organization"
                        : "Create New Organization"}
                </h3>

                <form onSubmit={createOrganization} className="form-group">
                    <input
                        type="text"
                        placeholder="Organization Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <input
                        type="email"
                        placeholder="Email (optional)"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                        type="tel"
                        placeholder="Phone (optional)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button type="submit" className="btn-primary">
                            {editingId
                                ? "Update Organization"
                                : "Create Organization"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={cancelEdit}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div style={{ marginBottom: "1.5rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <input
                    type="text"
                    placeholder="🔍 Search organizations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="all">All Organizations</option>
                    <option value="active">Active Organizations</option>
                    <option value="blocked">Blocked Organizations</option>
                </select>
            </div>

            {loading ? (
                <div className="loading">Loading organizations...</div>
            ) : filteredOrgs.length === 0 ? (
                <div>No organizations found</div>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Blocked</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredOrgs.map((org) => (
                            <tr key={org.id}>
                                <td>#{org.id}</td>
                                <td>{org.name}</td>
                                <td>{org.email || "-"}</td>
                                <td>
                                    {org.is_active
                                        ? "✓ Active"
                                        : "✗ Inactive"}
                                </td>
                                <td>
                                    {org.is_blocked
                                        ? "🔒 Blocked"
                                        : "🔓 Active"}
                                </td>
                                <td>
                                    <button onClick={() => editOrganization(org)}>
                                        Edit
                                    </button>

                                    <button onClick={() => toggleStatus(org)}>
                                        {org.is_active
                                            ? "Deactivate"
                                            : "Activate"}
                                    </button>

                                    <button
                                        onClick={() =>
                                            blockOrganization(org)
                                        }
                                    >
                                        {org.is_blocked
                                            ? "Unblock"
                                            : "Block"}
                                    </button>

                                    <button
                                        onClick={() =>
                                            deleteOrganization(org.id)
                                        }
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
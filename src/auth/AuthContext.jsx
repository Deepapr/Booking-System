import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

// provide a default value to avoid undefined when consumers call without a provider
const AuthContext = createContext({
    user: null,
    login: async () => {},
    logout: () => {},
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // loading while checking token

    // if there's a token saved, try to fetch the current user on mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            api
                .get("/me")
                .then((res) => setUser(res.data))
                .catch(() => {
                    // token invalid or expired
                    localStorage.removeItem("token");
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            const res = await api.post("/login", { email, password });

            localStorage.setItem("token", res.data.token);
            setUser(res.data.user);
        } catch (err) {
            console.error(err);
            throw err; // rethrow so callers can display errors
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    // optional helper to register a new user
    const register = async (userData) => {
        try {
            const res = await api.post("/register", userData);
            localStorage.setItem("token", res.data.token);
            setUser(res.data.user);
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    return (
        <AuthContext.Provider
            value={{ user, login, logout, register, loading }}
        >
            {loading ? <p>Loading...</p> : children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
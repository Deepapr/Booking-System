import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import Services from "./pages/Services";
import Organizations from "./pages/Organizations";
import PrivateRoute from "./components/PrivateRoute";
import Header from "./components/Header";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Header />
                <Routes>
                    <Route path="/" element={<Login />} />

                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    />

                    <Route
                        path="/organizations"
                        element={
                            <PrivateRoute roles={["super_admin"]}>
                                <Organizations />
                            </PrivateRoute>
                        }
                    />

                    <Route
                        path="/services"
                        element={
                            <PrivateRoute roles={["org_admin"]}>
                                <Services />
                            </PrivateRoute>
                        }
                    />

                    <Route
                        path="/bookings"
                        element={
                            <PrivateRoute roles={["org_admin", "staff"]}>
                                <Bookings />
                            </PrivateRoute>
                        }
                    />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
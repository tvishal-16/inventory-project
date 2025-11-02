import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Welcome from "./pages/welcome";
import Dashboard from "./components/Dashboard";
import SalesPage from "./components/SalesPage";
import ProductsPage from "./components/ProductsPage";
import PrivateRoute from "./PrivateRoute";
import Sidebar from "./components/Sidebar";

export default function App() {
  return (
    <Routes>
      {/* Default: go to Login */}
      <Route path="/" element={<Navigate to="/login" />} />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Welcome Screen (after login) */}
      <Route
        path="/welcome"
        element={
          <PrivateRoute>
            <Welcome />
          </PrivateRoute>
        }
      />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <div className="app-container">
              <Sidebar />
              <div className="main-area">
                <Dashboard />
              </div>
            </div>
          </PrivateRoute>
        }
      />

      {/* Sales */}
      <Route
        path="/sales"
        element={
          <PrivateRoute>
            <div className="app-container">
              <Sidebar />
              <div className="main-area">
                <SalesPage />
              </div>
            </div>
          </PrivateRoute>
        }
      />

      {/* Products */}
      <Route
        path="/products"
        element={
          <PrivateRoute>
            <div className="app-container">
              <Sidebar />
              <div className="main-area">
                <ProductsPage />
              </div>
            </div>
          </PrivateRoute>
        }
      />

      {/* Invalid URLs → Login */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

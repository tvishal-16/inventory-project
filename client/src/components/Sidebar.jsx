import React from "react";
import { NavLink } from "react-router-dom";
import "./sidebar.css";

export default function Sidebar() {
  return (
    <div className="sidebar">
      <div className="logo">prime<span>X</span></div>

      <nav className="menu">
        <NavLink to="/dashboard" className="menu-item">
          <i className="fas fa-chart-line"></i> Dashboard
        </NavLink>

        <NavLink to="/sales" className="menu-item">
          <i className="fas fa-shopping-cart"></i> Sales
        </NavLink>

        <NavLink to="/products" className="menu-item">
          <i className="fas fa-box"></i> Products
        </NavLink>

        <button
          className="menu-item logout"
          onClick={() => {
            localStorage.removeItem("auth");
            window.location.href = "/login";
          }}
        >
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </nav>
    </div>
  );
}

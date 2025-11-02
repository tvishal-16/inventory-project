import React from "react";
import "./welcome.css";

export default function Welcome() {
  return (
    <div className="welcome-wrap">
      <h1 className="welcome-title">Welcome to <span>PrimeX Inventory</span> 🚀</h1>
      <button className="enter-btn" onClick={() => window.location.href="/dashboard"}>
        Enter Dashboard →
      </button>
    </div>
  );
}

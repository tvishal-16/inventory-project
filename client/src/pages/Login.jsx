import React, { useState } from "react";
import "./auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (email === "admin@primex.com" && password === "123456") {
      localStorage.setItem("auth", "true");
      window.location.href = "/welcome";
    } else {
      alert("Invalid email or password");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="floating-bg"></div>
      <div className="floating-bg-2"></div>

      <form className="auth-box" onSubmit={handleLogin}>
        <h2 className="title">Welcome Back 👋</h2>
        <p className="subtitle">Login to continue</p>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          required
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

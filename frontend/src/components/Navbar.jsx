import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <div className="logo-icon">🧠</div>
        ResumeAI
      </Link>
      <div className="nav-links">
        <Link to="/upload" className={`btn ${pathname === "/upload" ? "btn-primary" : "btn-outline"}`}>
          Analyze resume
        </Link>
      </div>
    </nav>
  );
}

import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ isAuthenticated, onLogout }) {
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    onLogout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-content">
        {/* Left Side - Logo only */}
        <div className="navbar-left">
          <Link to={isAuthenticated ? "/blog" : "/"}>
            <img src="/blogspot.png" alt="BlogSpot Logo" className="navbar-logo" />
          </Link>
        </div>

        {/* Right Side - Links */}
        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/create-post" className="button button-secondary">
                Create Post
              </Link>
              <Link to="/saved-posts">Saved Posts</Link>
              <button onClick={handleLogoutClick} className="button button-primary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup" className="button button-primary">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

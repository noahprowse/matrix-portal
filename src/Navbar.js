// src/Navbar.js
import React from "react";
import { AppBar, Toolbar, Button, Box } from "@mui/material";
import { NavLink } from "react-router-dom";

function Navbar() {
  const linkStyle = {
    color: "white",
    marginRight: "20px",
    textDecoration: "none",
    fontWeight: 500,
    fontSize: "16px",
  };

  const activeStyle = {
    textDecoration: "underline",
    fontWeight: 700,
  };

  return (
    <AppBar position="static" sx={{ background: "#033580ff" }}> 
      <Toolbar>

        {/* MATRIX LOGO (optional) */}
        <Box sx={{ mr: 3 }}>
          <img
            src="/matrix_logo.png"
            alt="Matrix Logo"
            style={{ height: 40 }}
          />
        </Box>

        {/* NAV LINKS */}
        <NavLink
          to="/"
          style={({ isActive }) =>
            isActive ? { ...linkStyle, ...activeStyle } : linkStyle
          }
        >
          Home
        </NavLink>

        <NavLink
          to="/upload"
          style={({ isActive }) =>
            isActive ? { ...linkStyle, ...activeStyle } : linkStyle
          }
        >
          Upload
        </NavLink>

        <NavLink
          to="/reports"
          style={({ isActive }) =>
            isActive ? { ...linkStyle, ...activeStyle } : linkStyle
          }
        >
          Reports
        </NavLink>

        <NavLink
          to="/map"
          style={({ isActive }) =>
            isActive ? { ...linkStyle, ...activeStyle } : linkStyle
          }
        >
          Map
        </NavLink>

        {/* Spacer to push things right */}
        <Box sx={{ flexGrow: 1 }} />

        {/* LOGIN / LOGOUT reserved for future Azure login */}
        <Button variant="outlined" sx={{ color: "white", borderColor: "white" }}>
          Login
        </Button>

      </Toolbar>
    </AppBar>
  );
}

export default Navbar;

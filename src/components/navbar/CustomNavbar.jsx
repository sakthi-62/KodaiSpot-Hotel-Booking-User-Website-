import React, { useEffect, useState } from "react";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import Container from "react-bootstrap/Container";
import Button from "react-bootstrap/Button";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./CustomNavbar.css";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/experience", label: "Experience" },
  { to: "/termsconditions", label: "Terms & Conditions" },
];

// Must match expand="lg" (Bootstrap's lg breakpoint)
const DESKTOP_QUERY = "(min-width: 992px)";

const CustomNavbar = () => {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const closeSidebar = () => setExpanded(false);

  // Close the sidebar if the screen grows to laptop size while it is open
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const handleChange = (event) => {
      if (event.matches) setExpanded(false);
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  const handleBooking = () => {
    closeSidebar();
    navigate("/book"); // change this to your booking route
  };

  return (
    <Navbar
      expand="lg"
      sticky="top"
      expanded={expanded}
      onToggle={setExpanded}
      className="navbarClass"
    >
      <Container fluid className="navContainer">
        <Navbar.Brand as={Link} to="/" className="mist" onClick={closeSidebar}>
          Kodaispot
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="mainSidebar" className="menuToggle" />

        {/* Sidebar below 992px, normal navbar from 992px upwards */}
        <Navbar.Offcanvas
          id="mainSidebar"
          aria-labelledby="mainSidebarLabel"
          placement="end"
          className="sidebar"
        >
          <Offcanvas.Header closeButton className="sidebarHeader">
            <Offcanvas.Title id="mainSidebarLabel" className="sidebarTitle">
              KodaiSpot
            </Offcanvas.Title>
          </Offcanvas.Header>

          <Offcanvas.Body className="sidebarBody">
            <Nav as="nav" className="sidebarNav">
              {NAV_ITEMS.map(({ to, label }) => (
                <Nav.Link
                  key={to}
                  as={NavLink}
                  to={to}
                  end={to === "/"}
                  className="custom-link"
                  onClick={closeSidebar}
                >
                  {label}
                </Nav.Link>
              ))}
            </Nav>

            <Button className="buttonBook" onClick={handleBooking}>
              Book a stay
            </Button>
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Container>
    </Navbar>
  );
};

export default CustomNavbar;

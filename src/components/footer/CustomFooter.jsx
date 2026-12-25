import React from "react";
import { MdEmail } from "react-icons/md";
import { FaSquarePhone } from "react-icons/fa6";
import { FaInstagram, FaFacebook, FaYoutube } from "react-icons/fa";
import Button from "react-bootstrap/Button";
import "./CustomFooter.css";
const Footer = () => {
  return (
    <div>
      {" "}
      {/* footer */}
      <footer className="homefooter">
        <div className="hfooter">
          <h1 style={{ marginTop: "30px" }}>Mistry Mountains</h1>
        </div>
        <div className="hfooter" style={{ marginTop: "05px" }}>
          {" "}
          <h3>Kodaikanal, Dindigul, Tamil Nadu - 624101</h3>
        </div>
        <div className="hfooter">
          <MdEmail /> <span>KodaikanalHotel@gmail.com</span>
          <FaSquarePhone />
          <span>+91 7845129632</span>
        </div>
        <h4 style={{ textAlign: "center", marginTop: "20px" }}>Get In Touch</h4>
        <div className="socialmediaF">
          <Button
            variant="light"
            href="https://www.instagram.com/yourprofile"
            target="_blank"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <FaInstagram size={30} />
            Follow us
          </Button>
          <Button
            variant="light"
            href="https://www.facebook.com/yourprofile"
            target="_blank"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <FaYoutube size={30} color="#f21818" />
            <span>Follow us</span>
          </Button>
        </div>{" "}
        <div
          className="copyfooter"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.05)" }}
        >
          © 2021 Copyright:
          <a className="text-reset fw-bold" href="https://mdbootstrap.com/">
            MDBootstrap.com
          </a>
        </div>
      </footer>
    </div>
  );
};

export default Footer;

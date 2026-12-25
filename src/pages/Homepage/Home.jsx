// Bootstrap must come first so that your CSS files can override it
import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaLocationDot, FaRupeeSign } from "react-icons/fa6";
import Navbar from "../../components/navbar/CustomNavbar";
import Footer from "../../components/footer/CustomFooter";
import Room1 from "../../assets/room1/Room1.jpg";
import Room2 from "../../assets/room2/Room2.jpg";
import Room3 from "../../assets/room3/Room3.jpg";
import "./Home.css";
import { API_BASE_URL } from "../../config";

const roomImages = [Room1, Room2, Room3];

function Home() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quotes section: start animation when it scrolls into view
  const quotesRef = useRef(null);
  const [quotesVisible, setQuotesVisible] = useState(false);

  useEffect(() => {
    const el = quotesRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setQuotesVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Fetch room data from Spring Boot
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/rooms/rooms`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to fetch room details");
        }
        return response.json();
      })
      .then((data) => setRooms(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />

      {/* Hero section (animations are in Home.css) */}
      <section className="bg">
        <div className="headline">
          <h1 className="headh1">Wake Up to the Magic of Kodaikanal</h1>
          <p>
            Misty mornings, peaceful valleys, cool mountain air, and a stay
            designed for unforgettable moments
          </p>
        </div>
      </section>

      {/* Quotes */}
      <section
        className={`quotes ${quotesVisible ? "is-visible" : ""}`}
        ref={quotesRef}
      >
        <div className="quotesdiv">
          <h2>A Haven in the Hills</h2>
          <h5>
            Stay in thoughtfully designed cottages nestled in the scenic hills
            of Kodaikanal,
          </h5>
          <h6>
            where elegant rooms, breathtaking views, and modern comfort create
            an unforgettable mountain retreat.
          </h6>
        </div>
      </section>

      {/* Rooms fetched from MySQL through Spring Boot */}
      <section className="roomshead">
        {loading && <h3 className="room-status">Loading rooms...</h3>}

        {!loading && error && (
          <p className="room-status" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && rooms.length === 0 && (
          <p className="room-status">No rooms found in the database.</p>
        )}

        {!loading &&
          !error &&
          rooms.map((room, index) => (
            <article className="Rooms" key={room.id}>
              <div className="room-image">
                <img
                  src={room.image || roomImages[index % roomImages.length]}
                  alt={room.roomName || `Room ${room.id}`}
                  loading="lazy"
                />
              </div>

              <div className="room-name">
                <h3>{room.roomName}</h3>
                <FaLocationDot /> {room.location}
              </div>

              <div className="room-amount">
                <p>STARTING FROM</p>
                <strong>
                  <FaRupeeSign />
                  {Number(room.amount).toLocaleString("en-IN")}
                  <span>/day</span>
                </strong>
              </div>

              <div className="room-actions">
                <Link to={`/roomdetails/${room.id}`} className="btnbook-btn">
                  Book Now
                </Link>
                <Link to={`/roomdetails/${room.id}`} className="LinkDetailsbtn">
                  Details
                </Link>
              </div>
            </article>
          ))}
      </section>

      <Footer />
    </>
  );
}

export default Home;

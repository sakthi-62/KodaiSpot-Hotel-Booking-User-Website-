import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./Room1Details.css";

import Footer from "../../components/footer/CustomFooter";
import CustomNavbar from "../../components/navbar/CustomNavbar";
import { API_BASE_URL } from "../../config";
import {
  IoChevronBackCircleSharp,
  IoChevronForwardCircleSharp,
  IoClose,
  IoLocation,
} from "react-icons/io5";

import { FaRupeeSign, FaStar, FaAngleDown } from "react-icons/fa";

const API_URL = `${API_BASE_URL}/api/rooms`;
const IMAGE_BASE_URL = `${API_BASE_URL}/room-images`;
const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Room images
  const [photos, setPhotos] = useState([]);
  const [imagesLoading, setImagesLoading] = useState(true);
  const [imagesError, setImagesError] = useState("");

  // Room details
  const [room, setRoom] = useState(null);
  const [roomLoading, setRoomLoading] = useState(true);
  const [roomError, setRoomError] = useState("");

  // Full-screen gallery
  const [showImgCont, setShowImgCont] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);

  // Booking dates and guests
  const today = new Date().toLocaleDateString("en-CA");
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toLocaleDateString("en-CA");

  const [getCheckIn, setCheckIn] = useState(today);
  const [getCheckOut, setCheckOut] = useState(tomorrow);
  const [guests, setGuests] = useState(2);
  const [showGuestList, setShowGuestList] = useState(false);

  // Fetch room details

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRoom() {
      setRoomLoading(true);
      setRoomError("");
      setRoom(null);

      try {
        // Fetch room DETAILS, not images
        const response = await fetch(`${API_URL}/${id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Unable to load room details. Status: ${response.status}`,
          );
        }

        const data = await response.json();

        console.log("Room Details:", data);

        setRoom(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Room fetch error:", error);
          setRoomError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setRoomLoading(false);
        }
      }
    }

    fetchRoom();

    return () => controller.abort();
  }, [id]);

  // Fetch image paths and convert them into browser-accessible URLs

  useEffect(() => {
    const controller = new AbortController();

    async function fetchImages() {
      setImagesLoading(true);
      setImagesError("");
      setPhotos([]);

      try {
        const response = await fetch(`${API_BASE_URL}/api/rooms/${id}/images`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Image API error: ${response.status}`);
        }

        const data = await response.json();

        console.log("Image API response:", data);

        if (!Array.isArray(data)) {
          throw new Error("Expected an array of images");
        }

        const imageUrls = data
          .map((image) => {
            // Support string or object response
            const path =
              typeof image === "string"
                ? image
                : (image.imageUrl ?? image.image_url ?? image.url);

            if (!path || typeof path !== "string") {
              return null;
            }

            // Already a complete HTTP or HTTPS URL
            if (/^https?:\/\//i.test(path)) {
              return path;
            }

            // Convert Windows local path to relative path
            const relativePath = path
              .replace(/^D:[\\/]+RoomsPhoto[\\/]*/i, "")
              .replace(/\\/g, "/")
              .replace(/^\/+/, "");

            return (
              `${API_BASE_URL}/room-images/` +
              relativePath.split("/").map(encodeURIComponent).join("/")
            );
          })
          .filter(Boolean);

        console.log("Final image URLs:", imageUrls);

        setPhotos(imageUrls);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Image error:", error);
          setImagesError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setImagesLoading(false);
        }
      }
    }

    if (id) {
      fetchImages();
    }

    return () => controller.abort();
  }, [id]);

  // Gallery navigation
  const nextImage = () => {
    if (photos.length === 0) return;

    setCurrentImage((previous) => (previous + 1) % photos.length);
  };

  const previousImage = () => {
    if (photos.length === 0) return;

    setCurrentImage(
      (previous) => (previous - 1 + photos.length) % photos.length,
    );
  };

  const openImage = (index) => {
    if (index < 0 || index >= photos.length) return;

    setCurrentImage(index);
    setShowImgCont(true);
  };

  // Keyboard controls for gallery
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!showImgCont) return;

      if (event.key === "Escape") {
        setShowImgCont(false);
      }

      if (event.key === "ArrowLeft") {
        previousImage();
      }

      if (event.key === "ArrowRight") {
        nextImage();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showImgCont, photos.length]);

  // Check-in date handler
  const handleDateCheckIn = (event) => {
    const selectedDate = event.target.value;

    if (selectedDate < today) {
      alert("Only today and future dates are allowed.");
      return;
    }

    setCheckIn(selectedDate);

    if (selectedDate >= getCheckOut) {
      const nextDate = new Date(`${selectedDate}T00:00:00`);
      nextDate.setDate(nextDate.getDate() + 1);

      const newCheckOut = [
        nextDate.getFullYear(),
        String(nextDate.getMonth() + 1).padStart(2, "0"),
        String(nextDate.getDate()).padStart(2, "0"),
      ].join("-");

      setCheckOut(newCheckOut);
    }
  };

  // Check-out date handler
  const handleDateCheckOut = (event) => {
    const selectedDate = event.target.value;

    if (selectedDate <= getCheckIn) {
      alert("Check-out must be after check-in.");
      return;
    }

    setCheckOut(selectedDate);
  };

  // Calculate nights
  const calculateNights = (checkIn, checkOut) => {
    const inDate = new Date(`${checkIn}T00:00:00`);
    const outDate = new Date(`${checkOut}T00:00:00`);

    const nights = (outDate - inDate) / (1000 * 60 * 60 * 24);

    return nights > 0 ? nights : 0;
  };

  const nights = calculateNights(getCheckIn, getCheckOut);
  const getAmount = Number(room?.amount ?? 0);
  const totalAmount = nights * getAmount;

  if (roomLoading) {
    return <p>Loading room details...</p>;
  }

  if (roomError || !room) {
    return (
      <div className="Roomdetailscontainer">
        <h2>{roomError || "Room not found."}</h2>
      </div>
    );
  }

  return (
    <div>
      {showImgCont ? (
        <div className="fullimgcontainer">
          <div className="name">
            <h1>{room.roomName}</h1>
          </div>

          <div onClick={() => setShowImgCont(false)} className="closebtn">
            <IoClose size={40} />
          </div>

          <div className="nextbtn1">
            <div className="nextbtn1Next">
              <IoChevronBackCircleSharp size={50} onClick={previousImage} />
            </div>
          </div>

          <div className="fullimgbox">
            {photos.length > 0 && (
              <img
                src={photos[currentImage]}
                alt={`${room.roomName} photo ${currentImage + 1}`}
              />
            )}
          </div>

          <div className="indexnum">
            <h4>
              {photos.length ? currentImage + 1 : 0} / {photos.length}
            </h4>
          </div>

          <div className="nextbtn2">
            <div className="nextbtn2Next">
              <IoChevronForwardCircleSharp size={50} onClick={nextImage} />
            </div>
          </div>
        </div>
      ) : (
        <>
          <CustomNavbar />

          {/* Room image gallery */}
          <div className="mains">
            <div className="imgContainer">
              {imagesLoading ? (
                <p>Loading room images...</p>
              ) : imagesError ? (
                <p>{imagesError}</p>
              ) : photos.length === 0 ? (
                <p>No images found for room {id}.</p>
              ) : (
                <>
                  <div
                    className="Rimg1 large"
                    style={{
                      backgroundImage: `url("${photos[0]}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                    onClick={() => openImage(0)}
                  />

                  {photos.slice(1, 5).map((photo, index) => (
                    <div
                      key={`${photo}-${index}`}
                      className={`Rimg1 img${index + 2}`}
                      style={{
                        backgroundImage: `url("${photo}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                      onClick={() => openImage(index + 1)}
                    >
                      {index === 3 && photos.length > 5 && (
                        <>
                          <div className="innertext" />
                          <h1 style={{ color: "white" }}>
                            +{photos.length - 5} More Photos
                          </h1>
                        </>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Room information and booking */}
          <div className="Roomdetailscontainer">
            <div className="roomD">
              <div className="roomname">
                <div className="cottageName">
                  <h1>{room.roomName}</h1>
                </div>

                <div className="Rating">
                  <div className="rating">
                    <FaStar color="gold" />
                  </div>

                  <div className="location">
                    <IoLocation />
                    {room.location}
                  </div>
                </div>
              </div>

              <div className="roomBooking">
                <div className="bookingContainer">
                  <div className="bookingHeader">
                    <div className="priceBox">
                      <FaRupeeSign />
                      {getAmount.toLocaleString("en-IN")}/night
                    </div>

                    <div className="starBox">
                      <FaStar color="gold" size={24} />
                    </div>
                  </div>

                  <div className="check">
                    <div className="checkIn">
                      <div className="CI">CHECK-IN</div>

                      <div className="CIdate">
                        <input
                          type="date"
                          min={today}
                          value={getCheckIn}
                          onChange={handleDateCheckIn}
                        />
                      </div>
                    </div>

                    <div className="checkout">
                      <div className="CI">CHECK-OUT</div>

                      <div className="CIdate">
                        <input
                          type="date"
                          min={getCheckIn}
                          value={getCheckOut}
                          onChange={handleDateCheckOut}
                        />
                      </div>
                    </div>

                    <div className="guestsBox">
                      <div className="guestsLabel">GUESTS</div>

                      <div
                        className="guestsBottom"
                        onClick={() =>
                          setShowGuestList((previous) => !previous)
                        }
                      >
                        <span>
                          {guests} guest{guests > 1 ? "s" : ""}
                        </span>

                        <span className="arrow">
                          <FaAngleDown />
                        </span>
                      </div>

                      {showGuestList && (
                        <div className="guestList">
                          {[1, 2, 3, 4].map((number) => (
                            <div
                              key={number}
                              className="guestOption"
                              onClick={() => {
                                setGuests(number);
                                setShowGuestList(false);
                              }}
                            >
                              {number} guest{number > 1 ? "s" : ""}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="bookingBTN"
                    onClick={() => {
                      if (nights <= 0) {
                        alert(
                          "Please select valid check-in and check-out dates.",
                        );
                        return;
                      }

                      navigate("/confirmationDetails", {
                        state: {
                          roomid: room.id,
                          roomName: room.roomName,
                          amount: getAmount,
                          checkIn: getCheckIn,
                          checkOut: getCheckOut,
                          nights,
                          totalAmount,
                          guests,
                        },
                      });
                    }}
                  >
                    Continue To Booking
                  </div>

                  <div className="amountDetail">
                    <div className="information">You won’t be charged yet</div>

                    <div className="totalstay">
                      <div className="stayDay">
                        <FaRupeeSign />
                        {getAmount.toLocaleString("en-IN")}
                        <span> X </span>
                        <span>{nights} night(s)</span>
                      </div>

                      <div className="stayAmount">
                        <FaRupeeSign />
                        {totalAmount.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>

                  <div className="total">
                    <div className="totalText">Total</div>

                    <div className="totalAmount">
                      <FaRupeeSign />
                      {totalAmount.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="roomabout">
                <h1>About this place</h1>

                <div className="room-description">
                  <p>
                    {room.description?.trim()
                      ? room.description
                      : "No description available for this property."}
                  </p>
                </div>

                <div className="room-amenities">
                  <h2>What this place offers</h2>

                  <div className="amenities-display">
                    {room.amenities
                      ?.split(",")
                      .map((item) => item.trim())
                      .filter(Boolean)
                      .map((amenity, index) => (
                        <div
                          className="amenity-item"
                          key={`${amenity}-${index}`}
                        >
                          <span className="amenity-check">✓</span>
                          <span>{amenity}</span>
                        </div>
                      ))}

                    {!room.amenities?.trim() && (
                      <p>No amenities listed for this property.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Footer />
        </>
      )}
    </div>
  );
};

export default RoomDetails;

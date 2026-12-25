import React, { useState } from "react";
import "./GuestDetails.css";
import BookingSteps from "./BookingSteps";
import { useLocation, useNavigate } from "react-router-dom";
import { CiCalendar } from "react-icons/ci";
import { FaArrowRight } from "react-icons/fa6";
import { MdPeopleAlt } from "react-icons/md";
import { FaRupeeSign } from "react-icons/fa";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { API_BASE_URL } from "../../config";

const API_URL = `${API_BASE_URL}/api/rooms/guestDetils`;
function GuestDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  // Booking details received from RoomDetails.jsx
  const booking = location.state || {};

  const {
    amount,
    checkIn,
    checkOut,
    nights,
    totalAmount,
    guests,
    roomName,
    roomImage,
  } = booking;

  const roomId = booking.roomId ?? booking.roomid;

  // Guest form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [request, setRequest] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [savedGuestId, setSavedGuestId] = useState(null);

  // Format date for booking summary
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Invalid Date";
    }

    return date
      .toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      })
      .toUpperCase();
  };

  // Format currency
  const formatAmount = (value) => {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return "0";
    }

    return number.toLocaleString("en-IN");
  };

  // Navigate to OTP with ALL booking information
  const goToVerification = (id) => {
    navigate("/phoneverification", {
      state: {
        guestId: id,
        phonenumber: phone,

        roomid: roomId,
        roomName: roomName,
        roomImage: roomImage,

        checkIn: checkIn,
        checkOut: checkOut,

        guests: guests,
        nights: nights,

        amount: amount,
        totalAmount: totalAmount,
      },
    });
  };

  // Save guest details to Spring Boot
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    // Prevent duplicate guest insert on retry
    if (savedGuestId != null) {
      goToVerification(savedGuestId);
      return;
    }

    // Validate guest details
    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!phone || !isValidPhoneNumber(phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (roomId == null || !roomName || !checkIn || !checkOut) {
      setError("Room information is missing. Please select your room again.");
      return;
    }

    // Data expected by your existing backend
    const guestDetails = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phoneNumber: phone,
      specialRequest: request.trim(),

      checkIn: checkIn,
      checkOut: checkOut,

      numOfGuest: Number(guests),
      totalNight: Number(nights),
      totalAmount: Number(totalAmount),

      roomId: Number(roomId),
      roomName: roomName,
    };

    console.log("Sending Guest Details:", guestDetails);

    setSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(guestDetails),
      });

      const responseText = await response.text();

      console.log("HTTP Status:", response.status);
      console.log("Backend Response:", responseText);

      if (!response.ok) {
        throw new Error(
          `Server returned HTTP ${response.status}: ${responseText}`,
        );
      }

      if (!responseText.trim()) {
        throw new Error(
          "Guest may have been saved, but the backend returned an empty response. Check MySQL before submitting again.",
        );
      }

      let savedGuest;

      try {
        savedGuest = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Guest may have been saved, but the backend returned invalid JSON.",
        );
      }

      console.log("Saved Guest:", savedGuest);

      // FIX: savedGuest is defined here, not result
      const newGuestId = savedGuest.id;

      if (newGuestId == null) {
        throw new Error(
          "Guest may have been saved, but the backend did not return an ID. Check GuestDetails.java and your controller.",
        );
      }

      // Store saved ID to avoid duplicate submissions
      setSavedGuestId(newGuestId);

      console.log("Generated Guest ID:", newGuestId);

      // Send complete booking data to OTP page
      goToVerification(newGuestId);
    } catch (err) {
      console.error("Guest Details Error:", err);

      setError(err.message || "Unable to complete guest submission.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Page heading */}
      <div className="header">
        <h1>Complete Your Booking</h1>

        <h3 style={{ marginTop: "20px" }}>
          Secure your sanctuary in the misty hills
        </h3>
      </div>

      <BookingSteps currentStep={2} />

      <div className="detailscontainer">
        {/* Guest form */}
        <div className="userdiv">
          <div
            style={{
              width: "100%",
              padding: "30px",
            }}
          >
            <h3>GUEST INFORMATION</h3>

            <hr style={{ marginTop: "30px" }} />
          </div>

          <form className="detailc" onSubmit={handleSubmit}>
            {/* First Name */}
            <div className="fname">
              <div>
                <label>
                  First Name <span className="required">*</span>
                </label>

                <input
                  type="text"
                  placeholder="Enter First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Last Name */}
            <div className="lname">
              <div>
                <label>
                  Last Name <span className="required">*</span>
                </label>

                <input
                  type="text"
                  placeholder="Enter Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="email">
              <div>
                <label>
                  Email Address <span className="required">*</span>
                </label>

                <input
                  type="email"
                  placeholder="Enter Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Phone */}
            <div className="number">
              <label>
                Phone Number <span className="required">*</span>
              </label>

              <div className="num1">
                <PhoneInput
                  international
                  defaultCountry="IN"
                  value={phone}
                  onChange={setPhone}
                />
              </div>
            </div>

            {/* Special request */}
            <div className="request">
              <label>Special Request (Optional)</label>

              <textarea
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="Let us know about any special requirements."
                style={{
                  width: "100%",
                  height: "100px",
                }}
              />
            </div>

            {/* Error message */}
            {error && (
              <p
                role="alert"
                style={{
                  color: "red",
                  marginTop: "12px",
                }}
              >
                {error}
              </p>
            )}

            {/* Submit button */}
            <button
              className="confBtn"
              type="submit"
              disabled={submitting}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "10px",
                opacity: submitting ? 0.6 : 1,
              }}
            >
              {submitting
                ? "Saving Guest Details..."
                : "Continue to Verification"}

              {!submitting && <FaArrowRight />}
            </button>
          </form>
        </div>

        {/* Booking summary */}
        <div className="roomdetails">
          <div className="bookD">
            <div className="bookinghead">
              <h1>Booking Summary</h1>
            </div>

            {/* Selected cottage image */}
            <div className="Bimage">
              <img
                src={roomImage || "/room1/Room1(1).jpg"}
                alt={roomName || "Selected cottage"}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>

            {/* Room name */}
            {roomName && <h3 style={{ margin: "15px 0" }}>{roomName}</h3>}

            {/* Dates */}
            <div className="date">
              <div className="one">
                <CiCalendar size={25} className="calendarIcon" />
              </div>

              <div className="two">
                {formatDate(checkIn)} - {formatDate(checkOut)}
                <div>{nights ?? "—"} Nights</div>
              </div>

              <div className="three">
                {roomId != null && <a href={`/roomdetails/${roomId}`}>Edit</a>}
              </div>
            </div>

            {/* Guests */}
            <div className="date">
              <div className="one">
                <MdPeopleAlt size={25} className="calendarIcon" />
              </div>

              <div className="two">{guests ?? "—"} Adults</div>

              <div className="three">
                {roomId != null && <a href={`/roomdetails/${roomId}`}>Edit</a>}
              </div>
            </div>

            {/* Price calculation */}
            <div className="detailrate">
              <div className="detailone">
                <FaRupeeSign />
                {formatAmount(amount)} x {nights ?? "—"} Nights
              </div>

              <div className="detailtwo">
                <FaRupeeSign />
                {formatAmount(totalAmount)}
              </div>
            </div>

            {/* Total */}
            <div className="Total">
              <div className="totalone">
                <h2>Total</h2>
              </div>

              <div className="totaltwo">
                <FaRupeeSign />
                {formatAmount(totalAmount)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GuestDetails;

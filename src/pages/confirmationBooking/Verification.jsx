import React, { useEffect, useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { FaRegClock } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { parsePhoneNumberFromString } from "libphonenumber-js";

import BookingSteps from "./BookingSteps";
import "./Verification.css";

import { API_BASE_URL } from "../../config";

const OTP_API = `${API_BASE_URL}/api/dev/otp/verify`;
function Verification() {
  const location = useLocation();
  const navigate = useNavigate();

  // Receive all booking details from GuestDetails.jsx
  const booking = location.state || {};

  const {
    phonenumber,
    guestId,
    roomName,
    roomImage,
    checkIn,
    checkOut,
    guests,
    nights,
    amount,
    totalAmount,
  } = booking;

  const roomId = booking.roomId ?? booking.roomid;

  // OTP states
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const [timeLeft, setTimeLeft] = useState(59);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");

  const inputRefs = useRef([]);

  const enteredOtp = otp.join("");
  const isOtpComplete = /^\d{6}$/.test(enteredOtp);

  // OTP countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || verified) return;

    const timer = setTimeout(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, verified]);

  // Format countdown time
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${minutes}:${String(secs).padStart(2, "0")}`;
  };

  // Format phone number
  const phoneString = String(phonenumber ?? "").trim();

  const parsedPhone = phoneString
    ? parsePhoneNumberFromString(phoneString, "IN")
    : null;

  const formattedNumber =
    parsedPhone?.formatInternational() ||
    phoneString ||
    "Phone number unavailable";

  // Handle individual OTP input
  const handleOtpChange = (value, index) => {
    if (loading || verified) return;

    const digit = value.replace(/\D/g, "").slice(-1);

    setOtp((previous) => {
      const updated = [...previous];
      updated[index] = digit;
      return updated;
    });

    setMessage("");

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspace and Enter
  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (isOtpComplete) {
        handleVerify();
      }
    }
  };

  // Handle pasted OTP
  const handlePaste = (event) => {
    event.preventDefault();

    if (loading || verified) return;

    const pastedOtp = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedOtp) return;

    const updated = ["", "", "", "", "", ""];

    pastedOtp.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setMessage("");

    const nextIndex = Math.min(pastedOtp.length, 5);

    inputRefs.current[nextIndex]?.focus();
  };

  // Verify OTP with Spring Boot backend
  const handleVerify = async () => {
    if (loading || verified) return;

    if (!isOtpComplete) {
      setMessage("Please enter a valid 6-digit OTP.");
      return;
    }

    if (guestId === undefined || guestId === null) {
      setMessage("Guest ID is missing. Please complete Guest Details first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(OTP_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          guestId: guestId,
          otp: enteredOtp,
        }),
      });

      const responseText = await response.text();

      console.log("OTP HTTP Status:", response.status);

      console.log("OTP Backend Response:", responseText);

      if (!response.ok) {
        throw new Error(
          `OTP verification failed: HTTP ${response.status} - ${responseText}`,
        );
      }

      if (!responseText.trim()) {
        throw new Error("OTP backend returned an empty response.");
      }

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error("OTP backend returned invalid JSON.");
      }

      if (result.verified !== true) {
        throw new Error(result.message || "OTP not verified.");
      }

      // Mark OTP as verified
      setVerified(true);
      setMessage("OTP verified successfully!");

      console.log("OTP Verification Successful:", result);

      // Navigate to Razorpay payment page
      // Forward all selected booking information
      navigate("/payment", {
        replace: true,
        state: {
          ...location.state,
          guestId: result.guestId ?? guestId,
        },
      });
    } catch (error) {
      console.error("OTP Verification Error:", error);

      setMessage(error.message || "Unable to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Fake resend for development mode
  const handleResend = () => {
    if (loading || verified) return;

    setOtp(["", "", "", "", "", ""]);
    setTimeLeft(59);

    setMessage(
      import.meta.env.DEV
        ? "Development OTP: 123456 (no SMS sent)"
        : "Resend is not available.",
    );

    inputRefs.current[0]?.focus();
  };

  // Return to Guest Details
  const handleChangePhone = () => {
    navigate(-1);
  };

  return (
    <div>
      <BookingSteps currentStep={3} />

      <div className="container">
        <div className="otpbox">
          {/* Icon */}
          <div className="usericon">
            <div className="iconchild">
              <LockKeyhole size={40} color="white" />
            </div>
          </div>

          {/* Heading */}
          <div className="text">
            <h1>Verify Your Phone Number</h1>

            <h5
              style={{
                marginTop: "20px",
              }}
            >
              Enter the 6-digit verification code
            </h5>

            <h6
              style={{
                marginTop: "10px",
              }}
            >
              {formattedNumber}
            </h6>
          </div>

          {/* Development notice */}
          {import.meta.env.DEV && (
            <div
              style={{
                padding: "12px",
                background: "#eff6ff",
                color: "#1d4ed8",
                borderRadius: "8px",
                marginTop: "15px",
                textAlign: "center",
              }}
            >
              <strong>Development Mode</strong>

              <p>Test OTP: 123456</p>
            </div>
          )}

          {/* OTP input boxes */}
          <div className="otpinput">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                disabled={loading || verified}
                onChange={(event) => handleOtpChange(event.target.value, index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                onPaste={handlePaste}
                className="otp-digit"
                aria-label={`OTP digit ${index + 1}`}
              />
            ))}
          </div>

          {/* Timer and resend */}
          <div className="timer">
            {timeLeft > 0 ? (
              <div>
                <FaRegClock
                  style={{
                    marginRight: "5px",
                    marginBottom: "4px",
                  }}
                />

                <span>Resend Code in {formatTime(timeLeft)}</span>
              </div>
            ) : (
              <button
                type="button"
                className="resend-btn"
                onClick={handleResend}
                disabled={loading || verified}
              >
                Resend Code
              </button>
            )}
          </div>

          {/* Status message */}
          {message && (
            <p
              role="status"
              style={{
                textAlign: "center",
                marginTop: "15px",
                color: verified ? "green" : "red",
              }}
            >
              {message}
            </p>
          )}

          {/* Verify button */}
          <div className="verifybtn">
            <button
              type="button"
              className="vbtn"
              onClick={handleVerify}
              disabled={!isOtpComplete || loading || verified}
            >
              {loading
                ? "Verifying..."
                : verified
                  ? "Verified"
                  : "Verify & Continue"}
            </button>
          </div>

          {/* Change phone number */}
          <div className="Cnumber">
            <button
              type="button"
              onClick={handleChangePhone}
              disabled={loading || verified}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Change Phone Number
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Verification;

import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

import {
  Check,
  CalendarDays,
  Download,
  FileText,
  Home,
  MapPin,
  Clock,
  CreditCard,
} from "lucide-react";

import "./ReservationConfirmed.css";

// Remove trailing slash from API URL
const API_BASE = String(API_BASE_URL).replace(/\/+$/, "");

function ReservationConfirmed() {
  const location = useLocation();
  const navigate = useNavigate();

  // Booking details received from RazorpayPayment.jsx
  const booking = location.state || {};

  const {
    guestId,
    paymentDetails,
    roomName,
    roomImage,
    checkIn,
    checkOut,
    guests,
    nights,
  } = booking;

  // Download state
  const [downloading, setDownloading] = useState("");

  const [downloadError, setDownloadError] = useState("");

  // =========================================
  // BOOKING ID
  // =========================================

  const bookingId =
    booking.bookingId ??
    booking.BookingId ??
    paymentDetails?.bookingId ??
    paymentDetails?.BookingId ??
    null;

  // =========================================
  // GUEST NAME
  // =========================================

  const guestName =
    booking.guestName ||
    booking.GuestName ||
    paymentDetails?.guestName ||
    paymentDetails?.GuestName ||
    [paymentDetails?.firstName, paymentDetails?.lastName]
      .filter(Boolean)
      .join(" ") ||
    "Guest name unavailable";

  // =========================================
  // ROOM NAME
  // =========================================

  const cottageName =
    roomName || paymentDetails?.roomName || "Cottage unavailable";

  // =========================================
  // PAYMENT STATUS
  // =========================================

  const paymentStatus = String(
    paymentDetails?.status || "pending",
  ).toLowerCase();

  const paymentVerified =
    paymentDetails?.verified === true && paymentStatus === "captured";

  // =========================================
  // BOOKING STATUS
  // =========================================

  const reservationStatus = String(
    booking.bookingStatus ?? paymentDetails?.bookingStatus ?? "",
  ).toUpperCase();

  const isConfirmed =
    paymentVerified && ["CONFIRMED", "BOOKED"].includes(reservationStatus);

  // =========================================
  // PAYMENT AMOUNT
  // =========================================

  const paidAmount =
    paymentDetails?.amountRupees != null
      ? Number(paymentDetails.amountRupees)
      : paymentDetails?.amount != null
        ? Number(paymentDetails.amount) / 100
        : null;

  // =========================================
  // FORMAT DATE
  // =========================================

  const formatDate = (value) => {
    if (!value) {
      return "Not available";
    }

    const date = new Date(
      String(value).length === 10 ? `${value}T00:00:00` : value,
    );

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================================
  // FORMAT CURRENCY
  // =========================================

  const formatMoney = (value) => {
    const number = Number(value);

    if (
      value === null ||
      value === undefined ||
      value === "" ||
      !Number.isFinite(number)
    ) {
      return "Not available";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(number);
  };

  // =========================================
  // DOWNLOAD PDF
  // =========================================

  const downloadFile = async (type) => {
    setDownloadError("");

    // Check payment verification
    if (!paymentVerified) {
      setDownloadError("Payment verification is required before downloading.");
      return;
    }

    // Check booking confirmation
    if (!isConfirmed) {
      setDownloadError(
        "Your payment is verified, but your reservation is not confirmed yet. Please wait for confirmation.",
      );
      return;
    }

    // Check booking ID
    if (!bookingId) {
      setDownloadError("Booking ID is unavailable.");
      return;
    }

    if (downloading) {
      return;
    }

    setDownloading(type);

    try {
      // Select the correct Spring Boot endpoint
      const endpoint =
        type === "confirmation"
          ? `/api/bookings/${encodeURIComponent(bookingId)}/confirmation-pdf`
          : `/api/bookings/${encodeURIComponent(bookingId)}/receipt-pdf`;

      console.log("PDF Download URL:", `${API_BASE}${endpoint}`);

      // Call Spring Boot API
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/pdf",
        },
      });

      // Handle backend errors
      if (!response.ok) {
        const contentType = response.headers.get("content-type") || "";

        let errorMessage = "";

        if (contentType.includes("application/json")) {
          const errorData = await response.json();

          errorMessage =
            errorData.message || errorData.detail || JSON.stringify(errorData);
        } else {
          errorMessage = await response.text();
        }

        throw new Error(
          errorMessage || `PDF download failed. HTTP ${response.status}`,
        );
      }

      // Convert response into PDF blob
      const blob = await response.blob();

      if (
        blob.type !== "application/pdf" &&
        response.headers.get("content-type")?.includes("application/pdf") !==
          true
      ) {
        throw new Error("The server response is not a valid PDF.");
      }

      if (blob.size === 0) {
        throw new Error("The generated PDF file is empty.");
      }

      // Create downloadable URL
      const fileUrl = window.URL.createObjectURL(blob);

      // Create temporary download link
      const link = document.createElement("a");

      link.href = fileUrl;

      link.download =
        type === "confirmation"
          ? `Booking-Confirmation-${bookingId}.pdf`
          : `Payment-Receipt-${bookingId}.pdf`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      // Release browser memory
      window.setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 1500);

      console.log("PDF downloaded successfully:", link.download);
    } catch (error) {
      console.error("PDF Download Error:", error);

      setDownloadError(
        error.message || "Unable to download PDF. Please try again.",
      );
    } finally {
      setDownloading("");
    }
  };

  // =========================================
  // RESERVATION PAGE
  // =========================================

  return (
    <main className="reservation-page">
      {/* NAVIGATION */}
      <header className="reservation-navbar">
        <div className="reservation-logo">Misty Mountains</div>

        <button
          type="button"
          className="reservation-home-link"
          onClick={() => navigate("/")}
        >
          <Home size={16} />
          Home
        </button>
      </header>

      <section className="reservation-content">
        {/* STATUS ICON */}
        <div className="reservation-success-icon">
          {isConfirmed ? (
            <Check size={32} strokeWidth={3} />
          ) : (
            <Clock size={30} />
          )}
        </div>

        {/* HEADING */}
        <h1 className="reservation-title">
          {isConfirmed ? "Your Stay Is Confirmed!" : "Reservation Status"}
        </h1>

        <p className="reservation-subtitle">
          {isConfirmed
            ? "Your Kodaikanal escape is officially booked. We're excited to welcome you!"
            : paymentVerified
              ? "Your payment has been verified. Please wait for your reservation confirmation. Do not pay again."
              : "Your payment verification is pending. Please check your transaction status."}
        </p>

        {/* BOOKING CARD */}
        <div className="reservation-card">
          {/* BOOKING ID */}
          <div className="reservation-card-header">
            <div>
              <span className="reservation-label">Booking ID</span>

              <h3 className="reservation-booking-id">
                {bookingId || "Not available"}
              </h3>
            </div>

            <span
              className={
                isConfirmed
                  ? "reservation-status confirmed"
                  : "reservation-status pending"
              }
            >
              {isConfirmed ? "Confirmed" : "Pending"}
            </span>
          </div>

          <div className="reservation-divider" />

          {/* GUEST AND COTTAGE */}
          <div className="reservation-info-grid">
            <div className="reservation-info">
              <span className="reservation-label">Guest</span>

              <strong>{guestName}</strong>
            </div>

            <div className="reservation-info">
              <span className="reservation-label">Cottage</span>

              <strong>{cottageName}</strong>
            </div>
          </div>

          {/* ROOM IMAGE */}
          {roomImage && (
            <div style={{ marginTop: "20px" }}>
              <img
                src={roomImage}
                alt={cottageName}
                style={{
                  width: "100%",
                  maxHeight: "220px",
                  objectFit: "cover",
                  borderRadius: "12px",
                }}
              />
            </div>
          )}

          {/* DATE DETAILS */}
          <div className="reservation-dates">
            <span className="reservation-label">Stay Details</span>

            <div className="reservation-date-row">
              <CalendarDays size={17} />

              <span>
                {formatDate(checkIn)}
                {" - "}
                {formatDate(checkOut)}
              </span>
            </div>

            <div className="reservation-stay-info">
              {nights ?? "—"} Night(s)
              {" · "}
              {guests ?? "—"} Guest(s)
            </div>
          </div>

          <div className="reservation-divider" />

          {/* PAYMENT DETAILS */}
          <div className="reservation-total">
            <div>
              <span>{paymentVerified ? "Total Paid" : "Payment Amount"}</span>

              <p
                style={{
                  fontSize: "12px",
                  color: "#85877f",
                  marginTop: "5px",
                }}
              >
                Payment Method: {paymentDetails?.method || "Razorpay"}
              </p>
            </div>

            <strong>
              {paymentVerified ? formatMoney(paidAmount) : "Pending"}
            </strong>
          </div>

          {/* PAYMENT STATUS */}
          <div style={{ marginTop: "18px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <span className="reservation-label">Payment Status</span>

              <strong
                style={{
                  color: paymentVerified ? "#168447" : "#b7791f",
                }}
              >
                {paymentVerified ? "SUCCESSFUL" : "PENDING"}
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span className="reservation-label">Booking Status</span>

              <strong
                style={{
                  color: isConfirmed ? "#168447" : "#b7791f",
                }}
              >
                {reservationStatus || "PENDING"}
              </strong>
            </div>
          </div>

          {/* PAYMENT REFERENCE */}
          {paymentDetails?.paymentId && (
            <p
              style={{
                fontSize: "12px",
                color: "#85877f",
                marginTop: "18px",
                marginBottom: 0,
                wordBreak: "break-word",
              }}
            >
              Payment ID: {paymentDetails.paymentId}
            </p>
          )}

          {paymentDetails?.orderId && (
            <p
              style={{
                fontSize: "12px",
                color: "#85877f",
                marginTop: "8px",
                marginBottom: 0,
                wordBreak: "break-word",
              }}
            >
              Order ID: {paymentDetails.orderId}
            </p>
          )}

          {/* GUEST REFERENCE */}
          {guestId != null && (
            <p
              style={{
                fontSize: "12px",
                color: "#85877f",
                marginTop: "8px",
                marginBottom: 0,
              }}
            >
              Guest Reference: {guestId}
            </p>
          )}

          {/* PAYMENT DATE */}
          {paymentDetails?.paymentDate && (
            <p
              style={{
                fontSize: "12px",
                color: "#85877f",
                marginTop: "8px",
                marginBottom: 0,
              }}
            >
              Payment Date: {formatDate(paymentDetails.paymentDate)}
            </p>
          )}
        </div>

        {/* =====================================
            PDF DOWNLOAD SECTION
        ===================================== */}

        <div className="reservation-actions">
          {/* BOOKING CONFIRMATION */}
          <button
            type="button"
            className="reservation-download-primary"
            onClick={() => downloadFile("confirmation")}
            disabled={!isConfirmed || !bookingId || downloading !== ""}
          >
            <Download size={17} />

            {downloading === "confirmation"
              ? "Downloading..."
              : "Download Confirmation"}
          </button>

          {/* PAYMENT RECEIPT */}
        </div>

        {/* DOWNLOAD ERROR */}
        {downloadError && (
          <div
            role="alert"
            style={{
              background: "#fff1f0",
              color: "#b42318",
              padding: "14px",
              borderRadius: "8px",
              marginTop: "15px",
              fontSize: "13px",
              wordBreak: "break-word",
            }}
          >
            {downloadError}
          </div>
        )}

        {/* PENDING MESSAGE */}
        {!isConfirmed && (
          <p className="reservation-subtitle" style={{ marginTop: "18px" }}>
            {paymentVerified
              ? "Your payment was successfully captured. Your reservation is awaiting confirmation. Please do not pay again."
              : "Please wait until your payment is verified."}
          </p>
        )}

        {/* NAVIGATION LINKS */}
        <div className="reservation-bottom-links">
          <button type="button" onClick={() => navigate("/")}>
            View Stay Listings
          </button>

          <button type="button" onClick={() => navigate("/")}>
            Back to Home
          </button>
        </div>

        {/* FOOTER */}
        <div className="reservation-footer">
          <MapPin size={15} />

          <p>
            Need help? Contact our support team using the details on our
            website.
          </p>
        </div>
      </section>
    </main>
  );
}

export default ReservationConfirmed;

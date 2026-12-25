import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./RazorpayPayment.css";

import { API_BASE_URL } from "../../config";

const API = `${API_BASE_URL}/api/payment`;

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Not selected";

  const parts = String(value).split("-");

  if (parts.length !== 3) return String(value);

  const [year, month, day] = parts.map(Number);
  const date = new Date(year, month - 1, day);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Load Razorpay Checkout script
let razorpayScriptPromise;

function loadRazorpay() {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        resolve(Boolean(window.Razorpay));
      };

      script.onerror = () => {
        razorpayScriptPromise = null;
        resolve(false);
      };

      document.body.appendChild(script);
    });
  }

  return razorpayScriptPromise;
}

export default function RazorpayPayment() {
  const location = useLocation();
  const navigate = useNavigate();

  // Booking details received from the previous page
  const booking = location.state || {};

  const { guestId, roomName, roomImage, checkIn, checkOut, guests, nights } =
    booking;

  // Payment states
  const [loading, setLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);

  // Terms and Conditions
  const [termsAccepted, setTermsAccepted] = useState(false);

  // =========================================
  // CREATE RAZORPAY ORDER
  // =========================================

  useEffect(() => {
    if (!guestId) {
      setOrderLoading(false);
      setMessage(
        "Guest ID missing. Complete guest details and OTP verification first.",
      );
      return;
    }

    let active = true;

    async function prepareOrder() {
      setOrderLoading(true);
      setMessage("");
      setOrderDetails(null);

      try {
        const response = await fetch(`${API}/create-order`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ guestId }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Unable to prepare payment: ${errorText}`);
        }

        const data = await response.json();

        if (
          !data.orderId ||
          !data.keyId ||
          !Number.isFinite(Number(data.amount)) ||
          Number(data.amount) <= 0
        ) {
          throw new Error("Invalid Razorpay order response from backend.");
        }

        if (active) {
          setOrderDetails(data);
        }
      } catch (error) {
        if (active) {
          console.error("Order error:", error);
          setMessage(error.message);
        }
      } finally {
        if (active) {
          setOrderLoading(false);
        }
      }
    }

    prepareOrder();

    return () => {
      active = false;
    };
  }, [guestId]);

  // =========================================
  // OPEN RAZORPAY CHECKOUT
  // =========================================

  const handlePayment = async () => {
    if (
      !termsAccepted ||
      !guestId ||
      !orderDetails ||
      orderLoading ||
      loading ||
      paymentPending
    ) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error("Razorpay Checkout failed to load.");
      }

      const options = {
        key: orderDetails.keyId,
        amount: orderDetails.amount,
        currency: orderDetails.currency || "INR",

        name: "Kodaikanal Hotel Booking",
        description: roomName || "Cottage Room Booking",

        order_id: orderDetails.orderId,

        // Razorpay payment success handler
        handler: async (response) => {
          setMessage("Verifying payment securely...");
          setPaymentPending(true);

          try {
            const verifyResponse = await fetch(`${API}/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyResponse.ok) {
              throw new Error("Payment verification pending or failed.");
            }

            const result = await verifyResponse.json();

            console.log("VERIFY API RESPONSE:", result);

            // Only redirect after backend confirms captured payment.
            if (
              result.verified === true &&
              String(result.status).toLowerCase() === "captured"
            ) {
              setPaymentDetails(result);

              setMessage("Payment verified successfully!");

              // IMPORTANT:
              // Redirect even when bookingStatus is PENDING_PAYMENT.
              // The reservation page will display the correct status.
              navigate("/reservationConfirmed", {
                replace: true,
                state: {
                  ...booking,

                  guestId: result.guestId ?? guestId,

                  bookingId: result.bookingId ?? result.BookingId ?? null,

                  guestName:
                    result.guestName ??
                    result.GuestName ??
                    booking.guestName ??
                    "",

                  bookingStatus: result.bookingStatus ?? "PENDING",

                  paymentDetails: result,
                },
              });

              return;
            }

            // Payment has not been verified as captured.
            setMessage(
              "Payment verification is pending. Do not pay again until the transaction is checked.",
            );

            setPaymentPending(true);
          } catch (error) {
            console.error("Payment verification error:", error);

            setMessage(
              "Payment confirmation is pending. Do not pay again until the transaction is checked.",
            );

            setPaymentPending(true);
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },

        theme: {
          color: "#203b2e",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        console.error("Payment failed:", response.error);

        setMessage(
          "Payment failed. Check your transaction before trying again.",
        );

        setPaymentPending(true);
        setLoading(false);
      });

      razorpay.open();
    } catch (error) {
      console.error("Checkout error:", error);

      setMessage(error.message);
      setLoading(false);
    }
  };

  // Razorpay amount is in paise
  const paymentAmount = orderDetails ? Number(orderDetails.amount) / 100 : null;

  // =========================================
  // PAYMENT PAGE
  // =========================================

  return (
    <main className="payment-page">
      <section className="payment-card">
        {/* Heading */}
        <div className="payment-heading">
          <span className="payment-eyebrow">SECURE CHECKOUT</span>

          <h1>Confirm Your Payment</h1>

          <p>Review your stay and complete your booking securely.</p>
        </div>

        {/* Cottage details */}
        <div className="payment-property">
          {roomImage && !imageFailed ? (
            <img
              className="payment-property-image"
              src={roomImage}
              alt={roomName || "Selected cottage"}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="payment-property-image payment-image-placeholder">
              No image
            </div>
          )}

          <div className="payment-property-info">
            <h2>{roomName || "Your Cottage Booking"}</h2>

            <p>
              {guests ?? "—"} Guest(s) · {nights ?? "—"} Night(s)
            </p>
          </div>
        </div>

        {/* Check-in and check-out */}
        <div className="payment-stay-details">
          <div>
            <span>Check-in</span>
            <strong>{formatDate(checkIn)}</strong>
          </div>

          <div>
            <span>Check-out</span>
            <strong>{formatDate(checkOut)}</strong>
          </div>
        </div>

        {/* Payment information */}
        <div className="payment-price-details">
          <div>
            <span>Booking Reference</span>
            <strong>Guest #{guestId ?? "—"}</strong>
          </div>

          <div>
            <span>Payment Method</span>
            <strong>Razorpay Secure Checkout</strong>
          </div>
        </div>

        {/* Total amount */}
        <div className="payment-total">
          <span>Total to Pay</span>

          <strong>
            {paymentAmount === null
              ? "Calculating..."
              : formatMoney(paymentAmount)}
          </strong>
        </div>

        {/* Terms and Conditions */}
        <div className="payment-policy-box">
          <div className="payment-policy-heading">
            <span className="payment-policy-icon">✓</span>

            <div>
              <h3>Booking Policy Acknowledgement</h3>

              <p>
                Please review and accept our booking policy before proceeding
                with payment.
              </p>
            </div>
          </div>

          <label className="payment-policy-checkbox">
            <input
              type="checkbox"
              checked={termsAccepted}
              disabled={loading || paymentPending}
              onChange={(e) => setTermsAccepted(e.target.checked)}
            />

            <span>
              I agree to the{" "}
              <Link
                to="/termsconditions"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                Terms &amp; Conditions
              </Link>{" "}
              and understand that confirmed bookings are non-refundable, except
              where required by applicable law.
            </span>
          </label>
        </div>

        {/* Razorpay button */}
        <button
          type="button"
          className="payment-pay-button"
          onClick={handlePayment}
          disabled={
            !termsAccepted ||
            !guestId ||
            !orderDetails ||
            orderLoading ||
            loading ||
            paymentPending
          }
        >
          {orderLoading
            ? "Preparing Payment..."
            : loading
              ? "Please wait..."
              : paymentPending
                ? "Payment Status Pending"
                : paymentAmount === null
                  ? "Payment Unavailable"
                  : `PAY ${formatMoney(paymentAmount)}`}
        </button>

        {!termsAccepted && (
          <p className="payment-terms-hint">
            Please accept the Terms &amp; Conditions to enable payment.
          </p>
        )}

        {/* Secure payment note */}
        <p className="payment-secure-note">
          🔒 Your payment is processed securely by Razorpay.
        </p>

        {/* Status messages */}
        {message && (
          <p className="payment-message" role="status">
            {message}
          </p>
        )}

        {/* Verified payment details */}
        {paymentDetails && (
          <div className="payment-verified">
            <h3>Verified Payment Details</h3>

            <p>Booking ID: {paymentDetails.bookingId || "Pending"}</p>

            <p>Payment ID: {paymentDetails.paymentId}</p>

            <p>Order ID: {paymentDetails.orderId}</p>

            <p>Method: {paymentDetails.method}</p>

            <p>Payment Status: {paymentDetails.status}</p>

            <p>Booking Status: {paymentDetails.bookingStatus || "Pending"}</p>

            <p>
              Amount:{" "}
              {formatMoney(paymentDetails.amountRupees ?? paymentAmount)}
            </p>

            <p>Currency: {paymentDetails.currency}</p>

            <p>Payment Date: {paymentDetails.paymentDate}</p>
          </div>
        )}
      </section>
    </main>
  );
}

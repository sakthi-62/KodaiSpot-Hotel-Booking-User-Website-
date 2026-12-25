import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Room1Details from "./pages/RoomDetails/Room1Details";

import Home from "./pages/Homepage/Home";
import Review from "./pages/RoomDetails/Review";
import GuestDetails from "./pages/confirmationBooking/GuestDetails";
import Verification from "./pages/confirmationBooking/Verification";

import Experience from "./pages/exprience/Kodaikanal";

import RazorpayPayment from "./pages/paymentpage/RazorpayPayment";
import ReservationConfirmed from "./pages/confirmation-success/ReservationConfirmed";
import TermsConditions from "./pages/TermsConditions/TermsConditions";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/roomdetails/:id" element={<Room1Details />} />
          <Route path="/confirmationDetails" element={<GuestDetails />} />
          <Route path="/phoneverification" element={<Verification />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/rating" element={<Review />} />
          <Route path="/payment" element={<RazorpayPayment />} />
          <Route
            path="/reservationConfirmed"
            element={<ReservationConfirmed />}
          />{" "}
          <Route path="/termsconditions" element={<TermsConditions />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;


import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import "./Review.css";

const Review = () => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (rating === 0) {
      alert("Please select a rating");
      return;
    }

    if (review.trim() === "") {
      alert("Please write a review");
      return;
    }

    console.log({
      rating,
      review,
    });

    alert("Thank you for your review!");

    setRating(0);
    setReview("");
  };

  return (
    <div className="review-container">

      <h2>Share Your Experience</h2>

      <p className="review-subtitle">
        How was your stay with us?
      </p>

      {/* Rating Stars */}
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            className={star <= rating ? "star active" : "star"}
            onClick={() => setRating(star)}
          />
        ))}
      </div>

      <p className="rating-text">
        {rating === 0
          ? "Select your rating"
          : `${rating} out of 5 stars`}
      </p>

      {/* Review */}
      <textarea
        placeholder="Write your review..."
        value={review}
        onChange={(e) => setReview(e.target.value)}
      />

      <button onClick={handleSubmit}>
        Submit Review
      </button>

    </div>
  );
};

export default Review;


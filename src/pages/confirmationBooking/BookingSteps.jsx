import React from "react";
import "./BookingSteps.css";

const BookingSteps = ({ currentStep }) => {
  const steps = [
    {
      number: 1,
      title: "STAY",
    },
    {
      number: 2,
      title: "GUEST",
    },
    {
      number: 3,
      title: "VERIFY",
    },
    {
      number: 4,
      title: "PAYMENT",
    },
  ];

  return (
    <div className="bookingSteps">
      {steps.map((step, index) => {
        const completed = step.number < currentStep;
        const active = step.number === currentStep;

        return (
          <React.Fragment key={step.number}>
            <div className="stepItem">
              <div
                className={`stepCircle 
                  ${active ? "active" : ""} 
                  ${completed ? "completed" : ""}
                `}
              >
                {completed ? "✓" : step.number}
              </div>

              <div
                className={`stepTitle 
                  ${active || completed ? "activeTitle" : ""}
                `}
              >
                {step.title}
              </div>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`stepLine ${
                  step.number < currentStep ? "completedLine" : ""
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default BookingSteps;

import React from 'react';

interface PortionStepperProps {
  value: string; // ej: "4"
  onChange: (val: string) => void;
  min?: number;
  max?: number;
}

export const PortionStepper: React.FC<PortionStepperProps> = ({
  value,
  onChange,
  min = 1,
  max = 50
}) => {
  const currentNum = parseInt(value, 10) || 1;

  const handleDecrement = () => {
    const next = Math.max(min, currentNum - 1);
    onChange(String(next));
  };

  const handleIncrement = () => {
    const next = Math.min(max, currentNum + 1);
    onChange(String(next));
  };

  return (
    <div className="portion-stepper">
      <button
        type="button"
        className="stepper-btn"
        onClick={handleDecrement}
        disabled={currentNum <= min}
        title="Disminuir porción"
        aria-label="Disminuir porción"
      >
        −
      </button>

      <div className="stepper-value">
        {currentNum}
      </div>

      <button
        type="button"
        className="stepper-btn"
        onClick={handleIncrement}
        disabled={currentNum >= max}
        title="Aumentar porción"
        aria-label="Aumentar porción"
      >
        +
      </button>
    </div>
  );
};

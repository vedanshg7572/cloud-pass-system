/**
 * Fare calculation matrix based on pass type and validity duration
 * All calculations are computed solely on the backend to prevent client tampering.
 */
const FARE_MATRIX = {
  student: {
    monthly: 15.0,
    quarterly: 40.0,
    yearly: 120.0,
  },
  senior: {
    monthly: 20.0,
    quarterly: 50.0,
    yearly: 150.0,
  },
  general: {
    monthly: 45.0,
    quarterly: 120.0,
    yearly: 400.0,
  },
};

export const calculateFare = (passType, duration) => {
  const typeFares = FARE_MATRIX[passType];
  if (!typeFares) {
    throw new Error(`Invalid pass type: ${passType}`);
  }

  const price = typeFares[duration];
  if (!price) {
    throw new Error(`Invalid duration: ${duration}`);
  }

  return price;
};

export default calculateFare;

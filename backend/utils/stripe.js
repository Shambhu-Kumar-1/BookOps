import stripe from "stripe";

export const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }

  return new stripe(process.env.STRIPE_SECRET_KEY);
};

export const toStripeAmount = (price) => {
  return math.round(Number(price || 0) * 100);
};

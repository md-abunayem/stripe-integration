import { useState } from "react";

import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

function PaymentForm() {
  // Stripe object used to communicate with Stripe.js
  const stripe = useStripe();

  // Elements object manages Stripe UI components
  const elements = useElements();

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Stripe and Elements must be loaded first
    if (!stripe || !elements) {
      return;
    }

    setLoading(true);

    /**
     * confirmPayment()
     *
     * This sends the payment confirmation request
     * from the browser to Stripe.
     *
     * Card details never go to our backend.
     */
    const { error } = await stripe.confirmPayment({
      // The Payment Element contains card information
      elements,

      confirmParams: {
        /**
         * After successful payment,
         * Stripe redirects here.
         */
        return_url: "http://localhost:5173/payment-success",
      },
    });

    if (error) {
      // Payment failed
      setMessage(error.message);
    } else {
      // Payment succeeded
      setMessage("Payment successful!");
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Enter Payment Details</h2>

      {/**
       * PaymentElement renders:
       *
       * - Card Number
       * - Expiry Date
       * - CVC
       * - Wallet options
       * - Bank methods
       *
       * depending on customer location
       */}

      <PaymentElement />

      <button disabled={!stripe || loading}>
        {loading ? "Processing..." : "Pay Now"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}

export default PaymentForm;

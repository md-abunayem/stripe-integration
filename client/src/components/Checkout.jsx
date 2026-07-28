import { useState } from "react";
import axios from "axios";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import PaymentForm from "./PaymentForm";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function Checkout({ product }) {
  const [clientSecret, setClientSecret] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
  });

  const handleCheckout = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/create-payment-intent",
        {
          //as body data
          product,
          customer,
        },
      );

      setClientSecret(response.data.clientSecret);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Full Name"
        value={customer.name}
        onChange={(e) =>
          setCustomer({
            ...customer,
            name: e.target.value,
          })
        }
      />

      <br />

      <input
        type="email"
        placeholder="Email"
        value={customer.email}
        onChange={(e) =>
          setCustomer({
            ...customer,
            email: e.target.value,
          })
        }
      />

      <br />
      <br />

      <button onClick={handleCheckout}>Continue To Payment</button>

      {clientSecret && (
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
          }}
        >
          <PaymentForm />
        </Elements>
      )}
    </div>
  );
}

export default Checkout;

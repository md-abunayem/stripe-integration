import dotenv from "dotenv";
dotenv.config(); // Load environment variables

import express from "express";
import cors from "cors";
import Stripe from "stripe";
import { v4 as uuidv4 } from "uuid";

const app = express();

// Initialize Stripe using your Secret Key.
// Never expose this key to the frontend.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors()); // Allow requests from frontend
app.use(express.json()); // Parse JSON request body
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded data

const PORT = process.env.PORT || 5000;

/**
 * Health Check Route
 */
app.get("/", (req, res) => {
  res.send("Stripe Backend Running Successfully 🚀");
});

/**
 * POST /create-payment-intent
 *
 * Expected Request Body:
 *
 * {
 *   "product": {
 *      "id": "101",
 *      "name": "Lenovo IdeaPad",
 *      "price": 700
 *   },
 *   "customer": {
 *      "name": "Md Abu Nayem",
 *      "email": "nayem@gmail.com"
 *   }
 * }
 */
app.post("/create-payment-intent", async (req, res) => {
  try {
    const { product, customer } = req.body;

    /**
     * Basic Validation
     */
    if (!product || !customer) {
      return res.status(400).json({
        success: false,
        message: "Product and Customer information are required.",
      });
    }

    if (!product.price || product.price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price.",
      });
    }

    /**
     * Stripe accepts the smallest currency unit.
     *
     * $700 -> 70000 cents
     */
    const amount = Math.round(product.price * 100);

    /**
     * Generate an idempotency key.
     *
     * If the same request is retried due to a network issue,
     * Stripe won't create duplicate Payment Intents.
     */
    const customerIdempotencyKey = uuidv4();
    const paymentIntentIdempotencyKey = uuidv4();

    /**
     * Create a Customer.
     *
     * In production, first check if the customer already exists
     * in your database and reuse the Stripe Customer ID.
     */
    const stripeCustomer = await stripe.customers.create(
      {
        name: customer.name,
        email: customer.email,

        metadata: {
          application: "Stripe Learning Project",
        },
      },
      {
        idempotencyKey: customerIdempotencyKey,
      },
    );

    /**
     * Create the Payment Intent.
     */
    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount,
        currency: "usd",

        /**
         * Link the payment to the Stripe Customer.
         */
        customer: stripeCustomer.id,

        /**
         * Stripe will send a receipt
         * if Email Receipts are enabled.
         */
        receipt_email: customer.email,

        /**
         * Payment description shown
         * in the Stripe Dashboard.
         */
        description: `Purchase of ${product.name}`,

        /**
         * Automatically enables
         * supported payment methods.
         */
        automatic_payment_methods: {
          enabled: true,
        },

        /**
         * Store custom information
         * with the payment.
         */
        metadata: {
          productId: product.id || "",
          productName: product.name,
          productPrice: product.price.toString(),
        },
      },
      {
        /**
         * Prevent duplicate Payment Intents.
         */
        idempotencyKey: paymentIntentIdempotencyKey,
      },
    );

    /**
     * Send data required by the frontend.
     */
    return res.status(200).json({
      success: true,
      message: "Payment Intent Created Successfully",
      customerId: stripeCustomer.id,
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Stripe Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

/**
 * Start Server
 */
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

/*----------------------------------------------------------------
*Old version code
----------------------------------------------------------------*/

// import dotenv from "dotenv";
// dotenv.config({ path: "./.env" });

// import cors from "cors";
// import express, { urlencoded } from "express";
// import Stripe from "stripe";
// import { v4 as uuidv4 } from "uuid";

// const app = express();

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// app.use(express.json());
// app.use(urlencoded({ extended: true }));
// app.use(cors());

// const PORT = process.env.PORT || 5000;

// app.get("/", (req, res) => {
//   res.send("It is working perfetcly");
// });

// app.post("/payment", async (req, res) => {
//   const { product, token } = req.body;

//   console.log("Product: ", product);
//   console.log("Price: ", product.price);

//   const idempotencyKey = uuidv4();

//   return stripe.customers
//     .create({
//       email: token.email,
//       source: token.id,
//     })
//     .then((customer) => {
//       return stripe.charges.create(
//         {
//           amount: product.price * 100, //multiply by 100 because stripe calculates as cents
//           currency: "usd",
//           customer: customer,
//           receipt_email: token.email,
//           description: `Purchase of ${product.name}`,
//           shipping: {
//             name: token.card.name,
//             address: {
//               country: token.card.address_country,
//             },
//           },
//         },
//         { idempotencyKey },
//       );
//     })
//     .then((result) => res.status(200).json(result))
//     .catch((err) => console.log(err));
// });

// app.listen(PORT, () => {
//   console.log("Application is running on http://localhost:5000");
// });

//"use client";

//import { useEffect, useState } from "react";
//import { useRouter } from "next/navigation";
//import { apiFetch } from "../../lib/api.jsx";

//export default function CheckoutPage() {
 // const router = useRouter();
 // const [method, setMethod] = useState("card");
  //const [cart, setCart] = useState({ items: [] });
 // const [bankCode, setBankCode] = useState("");
 // const [accountNumber, setAccountNumber] = useState("");
 // const [shippingAddress, setShippingAddress] = useState("");
  //const [message, setMessage] = useState("");
 // const [loading, setLoading] = useState(true);

  //useEffect(() => {
  //  apiFetch("/cart")
   //   .then((data) => setCart(data.cart || { items: [] }))
   //   .catch(() => setMessage("Unable to load your cart."))
   //   .finally(() => setLoading(false));
  //}, []);

  //const items = cart.items || [];
  //const total = items.reduce((sum, item) => {
   // if (!item.product) return sum;
   // return sum + Number(item.product.price || 0) * Number(item.quantity || 1);
  //}, 0);

  //async function handleSubmit(event) {
   // event.preventDefault();
    //setLoading(true);
    //setMessage("");

    //try {
     // if (!shippingAddress.trim()) {
        //throw new Error("Please enter your shipping address.");
      //}

      //if (method === "bank" && (!bankCode || !accountNumber)) {
       // throw new Error("Please choose a bank and enter your account number.");
     // }

      //const payload = {
        //shippingAddress,
       // method,
      //  ...(method === "bank" ? { bankCode, accountNumber } : {}),
     // };

      //const result = await apiFetch("/payments/initialize", {
        //method: "POST",
        //credentials: "include",
       // headers: {
        //  "Content-Type": "application/json",
       // },
       // body: JSON.stringify(payload),
      //});

      //if (result?.authorizationUrl) {
      //  window.location.assign(result.authorizationUrl);
      //  return;
      //}

      //if (result?.success === false || result?.error) {
       // throw new Error(result?.message || "Payment initialization failed.");
      //}

      //setMessage("Payment initialized successfully.");
      //router.push("/orders");
    //} catch (error) {
     // console.error("Error during checkout:", error);
     // setMessage(error.message || "An error occurred during checkout.");
   // } finally {
      //setLoading(false);
    //}
  //}

  //if (loading) {
   // return <main className="p-6">Loading your order...</main>;
  //}

  //return (
   // <main className="mx-auto max-w-lg p-6">
      //<h1 className="mb-2 text-2xl font-bold">Enco Agro Store Checkout</h1>
     // <p className="mb-6 text-gray-600">Choose a payment method</p>

      //<fieldset className="space-y-3">
        //<legend className="mb-2 font-semibold">Payment method</legend>

        //<label className="flex items-center gap-2 rounded border p-3">
         // <input
            //type="radio"
           // name="paymentMethod"
            //checked={method === "card"}
           // onChange={() => setMethod("card")}
          ///>
          //<span>Pay with card</span>
        //</label>

        //<label className="flex items-center gap-2 rounded border p-3">
         // <input
           // type="radio"
           // name="paymentMethod"
           // checked={method === "bank"}
           // onChange={() => setMethod("bank")}
         // />
          //<span>Pay with bank transfer</span>
        //</label>
      //</fieldset>

      //{method === "card" && (
       // <div className="mt-4 rounded bg-gray-100 p-3 text-sm text-gray-700">
         // Your card details are handled by Paystack checkout. We do not store your card details.
       // </div>
     // )}

     // {method === "bank" && (
        //<div className="mt-4 space-y-3 rounded border p-3">
          //<label className="block">
         //   <span className="mb-1 block">Bank</span>
           // <select
             // className="w-full rounded border p-3"
             // value={bankCode}
              //onChange={(e) => setBankCode(e.target.value)}
             // required={method === "bank"}
          //  >
             // <option value="">Select a supported bank</option>
              //<option value="057">GTBank</option>
             // <option value="50211">Kuda</option>
              //<option value="paystack">Paystack</option>
            //</select>
          //</label>
        //</div>
      //)}

      //<form onSubmit={handleSubmit} className="mt-6 space-y-4">
        //<label className="block">
          //<span className="mb-1 block">Customer shipping address</span>
          //<textarea
           // className="w-full rounded border p-3"
           // value={shippingAddress}
           // onChange={(e) => setShippingAddress(e.target.value)}
           // placeholder="Enter your shipping address"
           // minLength={10}
           // required
          ///>
        //</label>

        //<label className="block">
          //<span className="mb-1 block">Total Amount in USD</span>
          //<input
           // type="text"
            //readOnly
           // className="w-full rounded border p-3"
           // value={total.toFixed(2)}
          ///>
        //</label>

       // {method === "bank" && (
          //<label className="block">
           // <span className="mb-1 block">Bank account number</span>
            //<input
              //type="text"
              //inputMode="numeric"
              //autoComplete="off"
              //maxLength={10}
              //pattern="[0-9]{10}"
              //className="w-full rounded border p-3"
              //value={accountNumber}
             // onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
             // placeholder="Enter account number"
             // required={method === "bank"}
           // />
          //</label>
        //)}

       // {message && (
         // <p role="status" className="text-red-500" aria-live="polite">
          //  {message}
         // </p>
        //)}

        //<button
          //type="submit"
          //disabled={loading}
          //className="w-full rounded bg-green-700 p-3 text-white disabled:opacity-50"
       // >
        //  {loading ? "Processing..." : "Pay Now"}
       // </button>
      //</form>
    //</main>
  //);
//}



"use client";

import { useState } from "react";
import  MyOrdersPage from "../order/page.jsx";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "Nigeria"
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${API}/api/orders`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Checkout failed");
      }

      window.location.href = data.authorization_url;

    } catch (error) {
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Enco Agro Store Checkout
      </h1>

      <form onSubmit={placeOrder} className="space-y-4">

        {[
          ["fullName", "Full Name"],
          ["phone", "Phone Number"],
          ["address", "Delivery Address"],
          ["city", "City"],
          ["state", "State"],
          ["country", "Country"]
        ].map(([name, label]) => (
          <input
            key={name}
            name={name}
            placeholder={label}
            value={form[name]}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-700 hover:bg-green-800 text-white rounded-lg p-4 font-bold disabled:opacity-50"
        >
          {loading
            ? "Preparing payment..."
            : "Continue to Paystack"}
        </button>

      </form>
    </main>
  );
}



//"use client";

//import { useState } from "react";

//export default function CheckoutPage() {
  //const [loading, setLoading] = useState(false);
  //const [error, setError] = useState("");

  //const handlePayment = async () => {
   // try {
     // setLoading(true);
      //setError("");

      //const response = await fetch(
        //`${process.env.NEXT_PUBLIC_API_URL}/api/payments/initialize`,
       // {
         // method: "POST",
        //  credentials: "include",
          //headers: {
           // "Content-Type": "application/json",
         // },
       // }
      //);

      //const data = await response.json();

      //if (!response.ok) {
     //   throw new Error(data.message || "Checkout failed");
      //}

      //if (!data.authorization_url) {
        //throw new Error("Paystack checkout URL missing");
      //}

      // Redirect customer to Paystack.
      //window.location.href = data.authorization_url;

    //} catch (err) {
     // setError(err.message);
     // setLoading(false);
    //}
  //};

  //return (
    //<main className="max-w-xl mx-auto p-6">

     // <h1 className="text-3xl font-bold mb-6">
      //  Enco Agro Store Checkout
      //</h1>

      //<p className="mb-6">
       // Complete your order securely using Paystack.
      //</p>

      //{error && (
       // <p className="text-red-600 mb-4">
        //  {error}
       // </p>
      //)}

      //<button
       // onClick={handlePayment}
       // disabled={loading}
       // className="bg-green-700 text-white px-8 py-3 rounded-lg w-full"
     // >
       // {loading ? "Connecting to Paystack..." : "Pay Now"}
      //</button>

    //</main>
 // );
//}



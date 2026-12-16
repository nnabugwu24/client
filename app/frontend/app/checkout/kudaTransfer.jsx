
"use client";

import { useEffect, useState } from "react";
import MyOrdesPage from "../order/page.jsx";


const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

export default function kudaTransfer({ orderId }) {
  const [payment, setPayment] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    async function createPayment() {
      try {
        const response = await fetch(
          `${API_URL}/api/payments/kuda/${orderId}`,
          {
            method: "POST",
            credentials: "include"
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message);
        }

        setPayment(result.payment);
        setStatus("pending");

      } catch (err) {
        setError(err.message);
        setStatus("error");
      }
    }

    if (orderId) createPayment();
  }, [orderId]);

  useEffect(() => {
    if (!payment || status === "paid") return;

    const checkPayment = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/payments/kuda/${orderId}/status`,
          { credentials: "include" }
        );

        if (!response.ok) return;

        const result = await response.json();

        if (result.status === "paid") {
          setStatus("paid");
        }
      } catch (err) {
        console.error(err);
      }
    };

    const interval = setInterval(checkPayment, 8000);

    checkPayment();

    return () => clearInterval(interval);
  }, [payment, orderId, status]);

  async function copyReference() {
    await navigator.clipboard.writeText(
      payment.paymentReference
    );
    alert("Payment reference copied");
  }

  if (status === "loading") {
    return <p>Preparing your bank transfer...</p>;
  }

  if (status === "error") {
    return <p className="text-red-600">{error}</p>;
  }

  if (status === "paid") {
    return (
      <div className="rounded-xl border p-6">
        <h2 className="text-xl font-bold text-green-600">
          Payment successful!
        </h2>

        <p>Your Enco Agro Store order is confirmed.</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto rounded-xl border p-6 space-y-4">

      <h2 className="text-2xl font-bold">
        Pay by Bank Transfer
      </h2>

      <p className="text-gray-600">
        Transfer the exact amount below to Enco Agro Store.
      </p>

      <div className="bg-gray-100 rounded-lg p-4 space-y-3">

        <div>
          <p className="text-sm text-gray-500">Bank</p>
          <p className="font-semibold">
            {payment.bankName}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Account Name
          </p>
          <p className="font-semibold">
            {payment.accountName}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Account Number
          </p>
          <p className="font-semibold">
            {payment.accountNumber}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Amount to Pay
          </p>

          <p className="text-2xl font-bold">
            ₦{Number(payment.amount).toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Transfer Narration / Reference
          </p>

          <p className="font-bold break-all">
            {payment.paymentReference}
          </p>

          <button
            onClick={copyReference}
            className="mt-2 rounded-lg bg-black text-white px-4 py-2"
          >
            Copy Reference
          </button>
        </div>

      </div>

      <div className="rounded-lg bg-yellow-50 p-4">
        <p className="font-semibold">
          Payment instructions
        </p>

        <ol className="list-decimal pl-5 text-sm space-y-2">
          <li>Open your banking application.</li>
          <li>Transfer the exact amount.</li>
          <li>Enter the order reference in the narration.</li>
          <li>Complete the transfer.</li>
          <li>Wait for automatic payment confirmation.</li>
        </ol>
      </div>

      <p className="text-sm text-orange-600">
        Payment status: Awaiting bank confirmation.
      </p>

    </div>
  );
}
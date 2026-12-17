"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api.jsx";


const API = process.env.NEXT_PUBLIC_API_URL;

 export default function AdminPaymentsPage() {
    const router = useRouter();
    const [payments, setPayments ] = useState([]);
    const [error, setError ] = useState("")

    useEffect(() => {
        async function loadPayments() {
            try {
                const response = await apiFetch("/admin/payments", {
                    credentials: "include",
                });

                if (response.status ===401 || response.status ===403)  {
                    router.replace("/admin/login");
                    return;
                }

                const data =await response.json();
                if (!response.ok) throw new Error(data.message || "could not load payments");
                setPayments(data.payments || []);
            } catch (err) {
                setError(err.message);
        }


            loadPayments();
        }
        // Dependency array for useEffect
    }, [router]);

    return (
        <main className="space-y-6 p-4 md:p-8">
            <header className="flex flex-wrap items-center justify-betwwen gap-3">
                <h1 className="text-2xl font-bold"> Payment Records</h1>
                <a href="/admin/dashboard" className="rounded border px-4 py-2"> Dashboard </a>
            </header>

            {error && <p role = "alert" className= "text-red-600">{error}</p>}

            <div className="overflow-x-auto rounded-xl bg-white">
                <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Reference</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Currency</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map((payment) => (
                            <tr key={payment._id} className="border-t">
                                <td className="p-3">
                                    {payment.user?.name || "Customer"}
                                    <br/>
                                    {payment.user?.email || ""}
                                </td>
                                <td className="p-3 break-all"> 
                                    {payment.paymentReference}
                                </td>
                                <td className="p-3">
                                {Number(payment.total || 0 ).toLocaleString("en-USD")}

                                </td>
                                <td className="p-3"> {payment.currency} </td>
                                <td className="p-3"> {payment.paymentStatus} </td>
                                <td className="p-3">
                                    {payment.createdAT ? new Date(payment.createdAt).toLocaleDateString() : "_"}
                                </td>
                            </tr>

                         ))}
                         {payments.length === 0 && (
                            <tr><td colSpan={6} className="p-5"> No payment records found </td></tr>
                         )}
                    </tbody>
                </table>
            </div>
        </main>

    )
 }
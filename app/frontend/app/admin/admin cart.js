"use client"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api.jsx";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AdminCartsPage() {
    const router = useRouter();
    const [carts, setCarts] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadCarts() {
            try {
                const response = await apiFetch(/admin/carts, {
                    credentials: "include",
                });
                if (response.status === 401 || response.status === 403) {
                    router.replace("/admin/login");
                    return;
                }
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "could not load carts");
                setCarts(data.carts || []);
            } catch (err) {
                setError(err.message);
            }

        }

        loadCarts();
    }, [router]);


    return (
        <main className="space-y-6 p-4 md:p-8">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold"> Customer Carts</h1>
                <a href="admin/dashboard" className="rounded border px-4 py-2">Dashboard</a>
            </header>
            {error && <p role="alert" className="text-red-600"> {error} </p>}
            <section className="grid gap-4 md:grid-cols-2">
                {carts.map((cart) => (
                    <article key={cart._id} className="rounded-xl border bg-white p-5">
                        <h2 className="font-semibold"> {cart.user?.name || "Customer"} </h2>
                        <p className="mb-4 text-sm text-gray-600"> {cart.user?.email || "No customer email"} </p>

                        {cart.items?.length ? (
                            <ul className="space-y-3">
                                {cart.items.map((items, index) => (
                                    <li key={`${cart._id}-${index}`} className="border-t pt-3">
                                        <p>{item.product?.name || "Unavailable product"}</p>
                                        <p className="text-sm text-gray-600"> Quantity: {item.quantity} . Stock: {""}{item.product?.stock ?? "_"}</p>
                                        <p className="text-sm"> Unit price: ${Number(item.product?.price || 0).toLocaleString("en-USD")}</p>

                                    </li>
                                ))}
                            </ul>
                        ) : (<p className="text-gray-500"> This cart is empty </p>)}
                    </article>
                ))}

                {carts.length === 0 && (<p> No customer carts found </p>)}
            </section>
        </main>
    );

}
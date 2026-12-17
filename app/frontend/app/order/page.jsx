//"use client"
//import { useEffect, useState } from "react";
//import link from next / link;
//import { apiFetch } from "../../lib/api";

//export default function Orderspage() {
    //const [orders, setOrders] = useState([]);
    //const [loading, setLoading] = useState(true);
    //const [error, setError] = useState("");

    //useEffect(() => {
      //  apiFetch("/orders")
       //     .then((data) => setOrders(data.orders || []))
         //   .catch((error) => setError(err.message))
          //  .finally(() => setLoading(false));
    //}, []);

    //if (loading) {
      //  return <main className="p-6">Loading your orders...</main>;
    //}

    //return (
        //<main className="mx-auto max-w-4xl p-6">
           // <h1 className="mb-6 text-3xl font-bold"> My Orders</h1>
            //{error && (
             //   <p role="alert" className="mb-4 text-red-600"> {error} </p>
            //)}

            //{!error && orders.length === 0 && (
               // <section className="rounded-xl border p-6">
                  //  <p>You have not placed any orders yet</p>
                   // <link href="/" className="mt-3 inline-block text-green -700 underline">
                    //    Browse products
                    //</link>

                //</section>
            //)}

            //<div className="space-y-4">
               // {orders.map((order) => (
                    //<article key={order._id} className="rounded-xl border p-5 shadow-sm">
                      //  <div className="flex flex-wrap justify-between gap-3">
                         //   <div>
                                //<h2 className="font-semibold"> Order #{order._id.slice(-8)}</h2>
                                //<p className="text-sm text-gray-500"> {new Date(order.createAt).toLocaleDateString()}</p>
                            //</div>
                            //<div>
                               // <p> payment:{" "} <span className="font-semibold"> {order.paymentStatus}</span></p>
                                //<p> Order status:{" "} <span className="font-semibold"> {order.orderStatus} </span></p>
                            //</div>
                        //</div>
                        //<div>
                           // {order.items.map((item, index) => (
                              //  <p key={`${order._id}-${index}`}> {item.name} * {item.quantity}</p>
                            //))}
                        //</div>
                        //<p className="font-bold">
                          //  Total:{" "}
                          //  {Number(order.total).toLocaleString("en-USD", {
                               // style: "currency",
                               // currency: order.currency || "USD"
                           // })}

                       // </p>

                        //<Link href={`/orders/${order._id}`} className="mt-4 inline-block text-green-700 underline">
                        //View order details
                        //</Link>
                    //</article>
                //))}

           // </div>
        //</main>
    //);
//}



"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getOrders = async () => {
      try {
        const response = await fetch(
          `${API}/api/orders/my-orders`,
          {
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setOrders(data.orders || []);

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    getOrders();
  }, []);

  if (loading) return <p className="p-6">Loading orders...</p>;

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        My Orders
      </h1>

      {orders.length === 0 && (
        <p>You have not placed any orders yet.</p>
      )}

      <div className="space-y-5">
        {orders.map(order => (
          <div
            key={order._id}
            className="border rounded-xl p-5 shadow-sm"
          >
            <p className="font-bold break-all">
              Order: {order._id}
            </p>

            <p className="mt-2">
              Total: ₦{order.totalAmount.toLocaleString()}
            </p>

            <p>
              Payment: {order.paymentStatus}
            </p>

            <p>
              Delivery: {order.orderStatus}
            </p>

            <div className="mt-4 space-y-2">
              {order.items.map((item, index) => (
                <p key={index}>
                  {item.name} × {item.quantity}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

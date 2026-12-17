//import { useEffect , useState } from "react";
//import { useRouter } from "next/navigation";
//import { apiFetch } from "../../lib/api.jsx";


//const API = process.env.NEXT_PUBLIC_API_URL;
//const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

//export default function AdminOrdersPage() {
    //const router = useRouter();
    //const [orders , setOrders] = useState([]);
    //const [message , setMessage] = useState("");


    //async function loadOrders() {
       // const response = await apiFetch("/admin/orders", {
         //   credentials: "include",
       // });

        //if (response.status === 401 || response.st5at5us === 403) {
        //    rout5er.replace("/admin/login");
          //  return;
       // }

        //const data = await respone.json();
        // if (!response.ok) throw new Error(data.message || "Could not laod orders");
         //setOrders(data.orders || []);
   // }

    //useEffect(() => {
       // loadOrders().catch((err) => setMessage(err.message));
    //}, []);

    //async function updateStatus(id, orderStatus) {
       // try {
         //   const response = await apiFetch("/admin/orders/${id}/status" , {
             //   method: "PATCH",
           //     credentials: "include",
             //   headers: { "Content-Type": "application/json"},
             //   body: JSON.stringify({orderStatus}),
           // })

           // const data = await response.json();
           // if (!response.ok) throw new Error(data.message || "Update failed");
            //      setMessage("Order status updated")
                //  await loadOrders();
        //} catch (error) {
           // setMessage(error.message);
      //  }
   // }

   // return (
      //  <main className="space-y-6 p-4 md:p-8">
          //  <header className="flex flex-wrap items-center justify-between gap-3">
               // <h1 className= "text-2xl font-bold"> Customer Orders</h1>
              //  <a href="/admin/dashboard" className="rounded border px-4 py-2"> Dashboard </a>
           // </header>

           // {message && <p role="status">{message}</p>}
            //<div className="overflow-x-auto rounded-xl bg-white">
                //<table className="w-full min-w-[900px] text-left text-sm">
                   // <thead className="bg-gray-100">
                      //  <tr>
                          //  <th className="p-3"> Order </th>
                           // <th className="p-3"> Customer</th>
                           // <th className="p-3">Items</th>
                           // <th className="p-3">Total</th>
                           // <th className="p-3"> Payment</th>
                           // <th className="p-3"> Order status</th>
                            //<th className="p-3"> Update</th>
                        //</tr>
                    //</thead>
                   // <tbody>
                       // {orders.map((order) =>{
                           // <tr key={order._id} className="border-t align-top">
                              //  <td className="p-3"></td>
                                //<td className="p-3"> {order.user?.name || "Customer"} <br/> {order.user?.email || ""} </td>
                               // <td className="p-3">
                                  //  {order.items?.map((item,index) =>{
                                      //  <div key={`${order._id}-${index}`}>
                                         //   {item.name} * {item.quantity}

                                       // </div>

                                   // })}
                                //</td>
                               // <td className="p-3">
                                  //  ${Number(order.total || 0 ).toLocaleString("en-USD")}

                               // </td>
                                //<td className="p-3"><span className= {order.paymentStatus === "Paid"? "font-semibold text-green-700": 
                               // "text-amber-700"}> {order.paymentStatus} </span> </td>

                               // <td className="p-3">{order.orderStatus}</td>
                               // <td className="p-3">
                                //    <select value={order.orderStatus} onChange={(e) => updateStatus(order._id, e.target.value)} 
                                  //  className="w-full rounded border p-2">

                                   // {statuses.map((status) =>(
                                      //  <option key={status} value={status}>{status}</option>
                                      //  ))}
                                   // <option value="Pending">Pending</option>
                                   // <option value="Processing">Processing</option>
                                    //<option value="Shipped">Shipped</option>
                                   // <option value="Delivered">Delivered</option>
                                    //<option value="Cancelled">Cancelled</option>
                                //</select>
                               // </td>
                            //</tr>
                        //})};
                        //{orders.length === 0 && (
                           // <tr><td colSpan={7} className="p-5"> No orders found</td></tr>
                       // )}
                    //</tbody>
                //</table>

            //</div>
       // </main>
    //);
        
//}


"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getOrders = async () => {
    try {
      const response = await fetch(
        `${API}/api/orders/admin/all`,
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
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `${API}/api/orders/admin/${id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setOrders(previous =>
        previous.map(order =>
          order._id === id ? data.order : order
        )
      );

      alert("Order status updated!");

    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <main className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        Enco Admin - Orders
      </h1>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 border">Order ID</th>
              <th className="p-3 border">Customer</th>
              <th className="p-3 border">Amount</th>
              <th className="p-3 border">Payment</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border">Update</th>
            </tr>
          </thead>

          <tbody>
            {orders.map(order => (
              <tr key={order._id}>
                <td className="p-3 border break-all">
                  {order._id}
                </td>

                <td className="p-3 border">
                  {order.user?.name || order.shippingAddress.fullName}
                </td>

                <td className="p-3 border">
                  ₦{order.totalAmount.toLocaleString()}
                </td>

                <td className="p-3 border">
                  {order.paymentStatus}
                </td>

                <td className="p-3 border">
                  {order.orderStatus}
                </td>

                <td className="p-3 border">
                  <select
                    value={order.orderStatus}
                    disabled={
                      order.paymentStatus !== "paid" ||
                      ["delivered", "cancelled"].includes(order.orderStatus)
                    }
                    onChange={e =>
                      updateStatus(order._id, e.target.value)
                    }
                    className="border p-2 rounded"
                  >
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
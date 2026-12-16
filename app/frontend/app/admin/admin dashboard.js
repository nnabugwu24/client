//"use client";

//import { useEffect, useState } from "react";
//import { useRouter } from "next/navigation";
//import { apiFetch } from "../../lib/api.jsx";


//export default function AdminDashboard() {
  //  const router = useRouter();
   // const [ dashboard, setDashboard ] = useState(null);
    //const [ error, setError ] = useState("Loading dashboard...");


    //useEffect(() => {
       // let active = true;

       // async function loadDashboard() {
          //  try {
             //   const response = await apiFetch("/admin/dashboard", {
             //       credentials: "include",
              //  });

               // if (response.status === 401 || response.status === 403) {
                //    router.replace("/admin/login");
                //    return;
               // }

                //const data = await response.json();

                //if (!response.ok) {
                 //   throw new Error(data.message || "Could not load dashboard");
                //}

                //if (active) {
                 //   setDashboard(data);
                //    setError("");
               // }
            //} catch (err) {
              //  if (active) setError(err.message);
            //}
       // }

        //loadDashboard();

        //return () => {
          //  active = false;
        //};

    //}, [router]);


   // async function logout() {
       // await apiFetch("/auth/logout",{
          //  method: "POST",
         //   credentials: "include",
        //});

       // router.replace("/admin/login");
   // }

    //if (!dashboard) {
      //  return < main className="p-5"> {error} </main>
   // }

   // const money = (value) =>
     //   new Intl.NumberFormat("en-USD" , {
       //     style: "currency",
          //  maximumFractionDigits: 2,
       // }) .format(value || 0 );

       // if (error) return <main className="p-6 text-red-600"> {error} </main>;
        //if (!dashboard) return <main className="p-6">Loading Admin Dashboard...</main>;


        //const cards = [
           // [ "Product" , dashboard.productCount],
            //[ "Customers" , dashboard.customerCount],
           // [ "Orders" , dashboard.orderCount],
           // [ "Pending payments" , dashboard.pendingCount],
           // [ "Verified paid-order total" , money(dashboard.paidRevenue)],
        //];


    //return (
       // <main className="min-h-screen bg-gray-100 p-4 md:p-8">
           // <div className="flex flex-wrap items-center justify-between mb-8">
               // <h1 className="text-2xl font-bold">
                //    Enco Admin Dashboard
               // </h1>

               // <button
                  //  onClick={logout}
                  //  className="rounded bg-red-600 px-4 py-2 text-white"
               // >
                   // Logout
                //</button>
           // </div>

            //<p className="mt-4">Welcome, {dashboard.admin}</p>

            //<div className="mt-6 rounded border p-5">
              //  <h2 className="font-semibold">
                //    Total customers
               // </h2>

               // <p className="mt-2 text-3xl">
                 //   {dashboard.totalCustomers}
                //</p>
            //</div>

            //<nav className="mt-6  mb-8 flex flex-wrap gap-3">
               // <a className="rounded  bg-green-700 px-4 text-white border py-3" href="/admin/products">
                //    Manage Products
               // </a>
               // <a className="rounded border bg-green-700 px-4 text-white py-3" href="/admin/orders">
                   // Manage Orders
                //</a>
                //<a className="rounded border bg-green-700 px-4 text-white py-3" href="/admin/customers">
                  //  Manage Customers
               // </a>
                //<a className="rounded border bg-green-700 px-4 text-white py-3" href="/admin/carts">
                 //   Manage Carts
                //</a>
                //<a className="rounded border bg-green-700 px-4 text-white py-3" href="/admin/login">
                  //   Login Admin
                //</a>
                //<a className="rounded border bg-green-700 px-4 text-white py-3" href="/admin/Register">
                 //    Register Admin
                //</a>
            //</nav>

            //<section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

               // {cards.map(([label, value]) => {
                  //  return (
                     //   <article key={label} className="rounded border bg-white p-4 shadow-sm">
                       //     <p className="text-sm text-gray-600">{label}</p>
                         //   <p className="mt-2 break-word text-2xl font-bold">{value}</p>
                        //</article>

                    //);
                //})}

            //</section>
        //</main>
   // );
//}



"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/page.jsx";


export default function AdminDashboard() {
  const API = process.env.NEXT_PUBLIC_API_URL;

  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Bitter Kola");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("0");
  const [image, setImage] = useState(null);

  async function loadProducts() {
    const response = await fetch(
      `${API}/api/admin/products`,
      { credentials: "include" }
    );

    if (response.status === 401 ||
        response.status === 403) {
      window.location.href = "/admin/login";
      return;
    }

    const data = await response.json();

    if (response.ok) {
      setProducts(data.products || []);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function resetForm() {
    setName("");
    setPrice("");
    setCategory("Bitter Kola");
    setDescription("");
    setStock("0");
    setImage(null);
    setEditingId(null);
  }

  function editProduct(product) {
    setEditingId(product._id);
    setName(product.name);
    setPrice(product.price);
    setCategory(product.category);
    setDescription(product.description || "");
    setStock(product.stock ?? 0);
    setImage(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function saveProduct(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("description", description);
      formData.append("stock", stock);

      if (image) {
        formData.append("image", image);
      }

      const url = editingId
        ? `${API}/api/admin/products/${editingId}`
        : `${API}/api/admin/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        credentials: "include",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      alert(data.message);

      resetForm();
      await loadProducts();

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    try {
      const response = await fetch(
        `${API}/api/admin/products/${id}`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      alert(data.message);
      await loadProducts();

    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5">

      <h1 className="text-3xl font-bold mb-6">
        Enco Agro Store Dashboard
      </h1>

      <form
        onSubmit={saveProduct}
        className="bg-white p-6 rounded-xl shadow mb-8 max-w-2xl"
      >
        <h2 className="text-xl font-bold mb-5">
          {editingId ? "Edit Product" : "Upload New Product"}
        </h2>

        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border p-3 rounded mb-4"
          required
        />

        <input
          type="number"
          placeholder="Product Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="0"
          step="0.01"
          className="w-full border p-3 rounded mb-4"
          required
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border p-3 rounded mb-4"
        >
          <option>Bitter Kola</option>
          <option>Sesame Seeds</option>
          <option>Cashew Nuts</option>
          <option>Ginger</option>
          <option>Hibiscus Flower</option>
          <option>Palm Oil</option>
          <option>Cassava Flakes</option>
        </select>

        <textarea
          placeholder="Product Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-3 rounded mb-4"
        />

        <input
          type="number"
          placeholder="Stock Quantity"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          min="0"
          className="w-full border p-3 rounded mb-4"
        />

        <label className="block font-medium mb-2">
          Product Image
        </label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) =>
            setImage(e.target.files?.[0] || null)
          }
          className="w-full mb-5"
          required={!editingId}
        />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-green-700 text-white px-6 py-3 rounded"
          >
            {loading
              ? "Saving..."
              : editingId
                ? "Update Product"
                : "Upload Product"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 text-white px-5 py-3 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="text-2xl font-bold mb-5">
        Manage Products ({products.length})
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {products.map((product) => (
          <div
            key={product._id}
            className="bg-white p-4 rounded-xl shadow"
          >
            <img
              src={
                product.imageUrl?.startsWith("http")
                  ? product.imageUrl
                  : `${API}${product.imageUrl}`
              }
              alt={product.name}
              className="w-full h-48 object-cover rounded"
            />

            <h3 className="font-bold text-lg mt-3">
              {product.name}
            </h3>

            <p className="text-green-700 font-bold">
              ₦{Number(product.price).toLocaleString()}
            </p>

            <p>Category: {product.category}</p>
            <p>Stock: {product.stock}</p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => editProduct(product)}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Edit
              </button>

              <button
                onClick={() => deleteProduct(product._id)}
                className="  bg-blue-600 text-white px-4 py-2 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}
"use client";

import { useEffect, useState,  } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api.jsx";

const emptyForm = {
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "Bitter kola",
    image: "",
};

export default function AdminProductsPage() {
    const router = useRouter();
    const [ products, setProducts ] = useState([]);
    const [ form, setForm ] = useState(emptyForm);
    const [ editingId , setEditingId ] = useState(null);
    const [ deleteProducts , setdeleteProducts] = useState("")
    const [ loading, setLoading ] = useState(false);
    const [ message, setMessage ] = useState("");

    async function loadProducts() {
        const response = await apiFetch(`${API}/admin/products` , {
            credentials: "include",
        });

        if (response.status === 401 || response.status === 403) {
            router.replace("/admin/login");
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.message || "Could not load products");
            return;
        
        }

        setProducts(data.products || [] );
    }

    useEffect(() => {
        let active = true;
        loadProducts().catch((err) => setMessage(err.message));
    }, [] );

    function change(field , value) {
        setForm((current) => ({ ...current, [field]: value }));
    }


    function editProduct(product) {
        setEditingId(product._id);
        setForm({
            name: product.name || "",
            description: product.description || "",
            price: String(product.price ?? ""),
            stock: String(product.stock ?? ""),
            category: product.category || "Bitter kola",
            image: product.image || "",
        });
    }



    async function submit(event) {
        event.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const body = new FormData();
            body.append("name", form.name);
            body.append("description", form.description);
            body.append("price", form.price);
            body.append("stock", form.stock);
            body.append("category", form.category);
            if (form.image instanceof File) {
                body.append("image", form.image);
            }
            const url = editingId
               ? `${API}/admin/products/${editingId}`
               : `${API}/admin/products`;

            const method = editingId ? "PUT" : "POST";

            const response = await apiFetch(url, {
                method: method,
                credentials: "include",
                body,
            });
            const data = await response.json();
            setMessage(editingId ? "Product updated successfully." : "Product created successfully.");
            setForm(emptyForm);
            setEditingId(null);
            await loadProducts();
        } catch (error) {
            setMessage("An error occurred while saving the product.");
        } finally {
            setLoading(false);
        }
    }

    async function deleteProduct(id) {
        if (!window.confirm("Delete this product?")) return;

        try {
            const response = await apiFetch(`/admin/products/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            setMessage("Product deleted successfully.");
            await loadProducts();
        } catch (error) {
            setMessage("An error occurred while deleting the product.");
        }

    }

    return (
        <main className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Product Management</h1>
                <a href="/admin/dashboard" className="rounded border px-4 py-2">Back to dashboard</a>

            </header>
            <form onSubmit={submit} className="grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2">
                <h2 className= "text-lg font-semibold md:col-span-2">
                    {editingId ? "Edit product" : "Add a new product"}

                </h2>
                <input
                   className="rounded border p-3"
                   placeholder="Product name"
                   value={form.name}
                   onChange={(e) => change("name" , e.target.value)}
                   required
                />

                <select
                    className="rounded border p-3" 
                    value={form.category}
                    onChange={(e) => change("category" , e.target.value)}
                >
                    {["Bitter kola", "Sesame seeds", "Cashew nuts" , "Ginger", "Hibiscus flower", "Palm oil", "Cassava flakes"].map
                        ((category) => (
                            <option key={category} value={category}> {category} </option>
                        ))}
                </select>

                <input
                   className="rounded border p-3"
                   type="number"
                   min="0"
                   step="0.01"
                   placeholder="price in USD"
                   value={form.price}
                   onChange={(e) => change("price", e.target.value)}
                   required

                />
                <input
                  className="rounded border p-3"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Stock quantity"
                  value={form.stock}
                  onChange= {(e) => change("stock", e.target.value)}
                  required
                />

                < textarea
                    className="rounded border p-3 md:col-span-2"
                    placeholder="Product description"
                    value={form.description}
                    onChange={(e) => change("description" , e.target.value)}
                />
                <label className= "block md:col-span-2">
                    <span>Product image(JPG , PNG , WebP, max 5MB)</span>
                    <input
                     type="file"
                     accept="image/jpeg.image/png.image/webp"
                     onChange ={(e) => change("image", e.target.files?.[0] || null)}
                    />
                </label>

                <div className="flex flex-wrap gap-3 md:col-span-2">
                    <button
                      disabled={loading}
                      className="rounded bg-green-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                        {loading ? "Saving..." : editingId ? "Update product": "Add product"}

                    </button>

                    {editingId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setForm(emptyForm)
                          }}
                          className= "rounded border px-5 py-3"
                        >
                          Cancel edit

                        </button>
                    )}
                </div>

                {message && <p role="status" className="md:col-span-2"> {message} </p>}

            </form>
            <section className="overflow-x-auto rounded-xl bg-white shadow-sm">
                <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3"> Product</th>
                            <th className="p-3"> Category</th>
                            <th className="p-3"> Price</th>
                            <th className="p-3"> Stock</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => (
                            <tr key={product._id} className="border-t">
                                <td  className="p-3"> {product.name} </td>
                                <td className="p-3"> {product.category}</td>
                                <td className="p-3">
                                    {new Intl.NumberFormat("en-USD", {
                                        style: "currency",
                                        currency: "USD",
                                        

                                    }).format(product.price)}
                                 </td>

                                 <td calssName="p-3" > {product.stock}</td>

                                 <td className="space-x-2 p-3">
                                    <button
                                        onClick={() => editProduct(product)} 
                                        className="rounded border px-3 py-2"
                                    >
                                        Edit

                                    </button>

                                    <button
                                       onClick={() => deleteProduct(product._id)}
                                       className="rounded bg-red-600 px-3 py-2 text-white"
                                    >
                                        Delete

                                    </button>
                                 </td>

                            </tr>

                        ))}

                        {products.length === 0 && (
                            <tr>
                                <td colSpan={5} className="p-5 text-center text-gray-500">
                                    No product added yet
                                </td>
                            </tr>
                            
                        )}
                    </tbody>
                </table>
            </section>

        </main>
    )
        

    

}

"use client";

import { useState } from "react";

export default function AddProductPage() {
  const [form, setForm] = useState({
    name: "",
    imageUrl: "",
    price: "",
    currency: "USD",
    category: "",
    description: "",
    priceRange: "",
    trialOrder: "",
    deliveryTime: "",
    supplyCapacity: "",
    stock: "0",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Product insertion failed"
        );
      }

      setMessage("Product added successfully!");

      setForm({
        name: "",
        imageUrl: "",
        price: "",
        currency: "USD",
        category: "",
        description: "",
        priceRange: "",
        trialOrder: "",
        deliveryTime: "",
        supplyCapacity: "",
        stock: "0",
      });

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    ["name", "Product Name"],
    ["imageUrl", "Product Image URL"],
    ["price", "Price"],
    ["category", "Category"],
    ["description", "Description"],
    ["priceRange", "Price Range"],
    ["trialOrder", "Trial Order"],
    ["deliveryTime", "Delivery Time"],
    ["supplyCapacity", "Supply Capacity"],
    ["stock", "Stock Quantity"],
  ];

  return (
    <main style={{
      maxWidth: "650px",
      margin: "40px auto",
      padding: "20px",
    }}>
      <h1>Add New Agro Product</h1>

      <form onSubmit={handleSubmit}>

        {fields.map(([name, label]) => (
          <div key={name} style={{ marginBottom: "15px" }}>
            <label>{label}</label>

            <input
              type={
                name === "price" || name === "stock"
                  ? "number"
                  : "text"
              }
              name={name}
              value={form[name]}
              onChange={handleChange}
              required={[
                "name",
                "imageUrl",
                "price",
                "category",
              ].includes(name)}
              min={
                name === "price" || name === "stock"
                  ? "0"
                  : undefined
              }
              step={name === "price" ? "0.01" : "1"}
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "5px",
                border: "1px solid #ccc",
                borderRadius: "6px",
              }}
            />
          </div>
        ))}

        <label>Currency</label>

        <select
          name="currency"
          value={form.currency}
          onChange={handleChange}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            margin: "8px 0 20px",
          }}
        >
          <option value="USD">USD</option>
          <option value="NGN">NGN</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            background: "#176b38",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {loading ? "Saving..." : "Add Product"}
        </button>

        {message && (
          <p role="status">{message}</p>
        )}

      </form>
    </main>
  );
}


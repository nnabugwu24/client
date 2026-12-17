
"use client";

import { useEffect, useState } from "react";
import Contact  from "../../components/page.jsx";
import Navbar  from  "../../components/pageNavbar.jsx";
import { useCart } from "../../context/page.jsx";
import CartPage from "../cart/page.jsx";
import MyOrdersPage from  "../order/page.jsx";
import Login from "../login/page.jsx";
import RegisterPage from "../register/page.jsx";
import CheckoutPage from "../checkout/page.jsx";
import VerifyPayment from "../checkout/pageVerify.jsx"
//import CheckoutPage from "../checkout/kuda.jsx"
//import kudaTransfer from "../checkout/pagekudaTransfer.jsx"
import PaymentCallback  from "../payment/pagecallback.jsx"
import PaymentSuccess from  "../payment/pagepayment-success.jsx";
import AdminLogin from "../admin/admin login.js";
import AdminDashboard from "../admin/admin dashboard.js";

import ProductSearch from "../../components/ProductSearch.js";
 

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


const getImageUrl = (imageUrl) => {
                        if (!imageUrl) return "/placeholder.png";
                       

                        if (imageUrl.startsWith("http")) {
                         return imageUrl;
                         }

                         const cleanPath =
                        imageUrl.replace(/^\/+/, "");

                        const imagePath = 
                        cleanPath.startsWith("images/")
                        ? cleanPath
                        : `images/${cleanPath}`;

                        const encodedPath = imagePath
                          .split("/")
                          .map(encodeURIComponent)
                          .join("/")
                        
                        return
                        `${API_URL}/${encodedPath}`;
                  };

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  async function addToCart(product) {
  try {
    const response = await fetch(
      "http://localhost:5000/api/cart/add",
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        
        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.log(data.message || "Could not add product");
    }

    alert("Product added to cart successfully!");

  } catch (error) {
    console.error("Add to cart error:", error);
    alert(error.message);
  }
}
  

  async function handleSearch(filters = {}) {
  try {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "") {
        params.set(key, value);
      }
    });

    const response = await fetch(
      `${API_URL}/api/products/search?${params.toString()}`
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.log(data.message || "Product search failed");
    }

    setProducts(data.products);

  } catch (err) {
    console.error(err);
    setError(err.message);
  } finally {
    setLoading(false);
  }
 }

 // Load all products when homepage opens
 useEffect(() => {
  handleSearch();
 }, []);
  

  useEffect(() => {
    async function getProducts() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          console.log(`API Error: ${response.status}`);
        }

        const data = await response.json();

        console.log("API DATA:", data);

        if (!Array.isArray(data.products)) {
          throw new Error("Products array not found");
        }

        setProducts(data.products);
        console.log("PRODUCT DATA:", data.products);

      } catch (err) {
        console.error("HomePage product error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getProducts();
  }, []);

  if (loading) return <p>Loading ENCO STORE...</p>;

  if (error) return <p>Product Error: {error}</p>;
  
  





  return (
    <main>
      <h1 className="font-bold text-green-800 m-auto py-5 px-6 text-2xl">ENCO STORE</h1>  <Navbar/>

      <ProductSearch onSearch={handleSearch} />

      <div className="
  grid
  grid-cols-1
  sm:grid-cols-2
  lg:grid-cols-3
  xl:grid-cols-4
  gap-6
  p-5
">
        {products.map((product) => (
          <div
            key={product._id}
            className="border rounded-xl shadow-md p-4 bg-white"
          >
            {/* Product image */}

                <img
                    src={getImageUrl(product.imageUrl)}
                      alt={""}
                    className="w-full h-48 object-cover rounded-lg"
                    onError={(e) => {
                     console.log("Image failed:", e.currentTarget.src);
                     }}
                />

            

            
            <h2 className="text-lg font-bold mt-3">
              {product.name}
            </h2>

            
            <p className="text-green-700 font-bold mt-2">
              {product.description}
            </p>

            <p className="text-gray-800  font-bold mt-2">
              {product.priceRange}
            </p>

            {/* Add to Cart button */}
            <button
              onClick={()=> addToCart(product)}
              
              className="w-full bg-green-700 text-white py-3 rounded-lg mt-4 hover:bg-green-800"
            >
              { loading ? "Adding..." : "Add to Cart"}
            </button>
          </div>
        ))}
      </div>

      <Contact/>

        
    </main>
  );
}
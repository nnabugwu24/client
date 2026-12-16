//"use client";

//import { useState } from "react";
//import { useRouter }  from "next/navigation";
//import { apiFetch } from "../../lib/api.jsx";



//const API_URL = process.env.NEXT_ PUBLIC_API_URL;

//export default function AdminLoginPage() {
  //  const router = useROUTER();

   // const [email, setEmail]= useState("");
    //const [password , setPassword] = useState("");
   // const [error , setError ] = useState("");
   // const [loading, setloading ] = useState(false);

   // async function handleLogin(event) {
      //  event.prevenDefault();
       // setLoading(true);
      //  setError("");


       // try {
          //  const response = await apiFetch("/auth/login" , {
             //   method: "POST",
             //   credentials: "include",
              //  headers: { "Content-Type" : "application/json" },
              //  body: JSON.stringify({ email , password }),
           //});

          // const data = await response.json();

          // if (!response.ok) {
           // throw new Error(data.message || "Login failed");
            
          // }

          // if (data.user?.role !== "admin") {
           // await apiFetch("/auth/logout" , {
             //   method : "POST",
              //  credentials: "include"

            //})
           

           //throw new Error("This account does not have administrator access")
        //}

        //router.replace("/admin/dashboard")
    //} catch(err) {
      //  setError(err.message || "Could not log in ");
    //} finally {
    //    setLoading(false);
   // }
    
//} 


//return (

   // < main className="mx-auto max-w-md p-6">

     //  <h1 className="mb-5 text-2xl font-bold"> Enco Admin Login</h1>
      // <form onSubmit = {handleLogin} className="space-y-4">
       // <label className = "block">
          //  <span className="mb-1 block"> Admin email </span>
           // <input
            // type="email"
            // className="w-full rounded border p-3"
            // value={email}
            // onChange={(e)=> setEmail(e.target.value)}
            // required
           // />
        //</label>



        //<label className="block">
           // <span className="mb-1 block"> Password</span>
           // < input 
            //  type="email"
            // className="w-full rounded border p-3"
            // value={password}
            // onChange={(e)=> setPassWord(e.target.value)}
            // required
              
                
           // />
        //</label>

        //{error && (
          //  <p role="alert" className="text-red-600"> {error} </p>
        //)}

        //<button
        //type ="submit"
        //disabled ={loading}
        //className="w-30 rounded bg-green-700 p-3 text-white disabled:opacity-50"
       // >
          //  { loading ? "singing in..." : "Login as Admin"}

        //</button>

       //</form>


    //</main>

//);

//}



"use client";

import { useState } from "react";
import { useRouter } from "next/navigation.js";
import { apiFetch } from "../../lib/page.jsx";


export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

 // const API = process.env.NEXT_PUBLIC_API_URL;

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    try {
      // Reuse your existing customer login endpoint.
      const response = await apiFetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          //headers: {
           // "Content-Type": "application/json"
          //},
          credentials: "include",
          //body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Verify that the logged-in user is an admin.
      const check = await fetch(
        `${API}/api/admin/products`,
        { credentials: "include" }
      );

      if (!check.ok) {
        throw new Error("You are not authorized as admin");
      }

      router.push("/admin/dashboard");

    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center text-white justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">
          Enco Agro Store Admin
        </h1>

        <input
          type="email"
          placeholder="Admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-3 rounded mb-4"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-3 rounded mb-4"
          required
        />

        {error && (
          <p className="text-red-600 mb-3">{error}</p>
        )}

        <button
          type="submit"
          className="w-30 bd-green-700 rounded text-white p-3 rounded"
        >
          Admin Login
        </button>
      </form>
    </div>
  );
}
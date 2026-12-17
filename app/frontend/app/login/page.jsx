"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch }  from  "../../lib/page.jsx";
//const API_URL =
  //process.env.NEXT_PUBLIC_API_URL ||
 // "http://localhost:5000";

export default function Login() {
    const router = useRouter();
    const [ formData , setFormData ] = useState ({
        email: "",
        password: ""
    })
    const [ email , setEmail ] = useState("");
    const [ password , setPassword ] = useState("");
    const [ loading , setLoading ] = useState("");
    const [message , setMessage ] = useState("")

    function handleChange(event) {
        setFormData ({
            ...formData,
        [event.target.name]:
        event.target.value
        })
        if (name === "email") {
            setFormData((prev) =>({
                ...prev,
                email: value
            }));
        }
        if (name === "password") {
            setFormData((prev) => ({
                ...prev,
                password: value
            }))
        }
    };
    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setMessage("Login successfully");

        try {
            const response = await apiFetch("http://localhost:5000/api/auth/login",
                    
                {
                    methode:"POST",
                    credentials: "include",
                    //headers:{"Content-Type" : "application/json"},
                   // body:JSON.stringify({email:formData.email,password:formData.password}),
                },
            ); 
               
            setMessage("Login successfull");
            router.push("/HomePage")

        } catch(error) {
            setMessage(error.message);
        }finally{
            setLoading(false)
        }
    }
    return (
        <main className= "mx-auto max-w-md p-6">
            <h1 className="mb-6 text-2xl font-bold"> Customer Login</h1>
            <form onSubmit={handleSubmit} className= "space-y-4">
                <input
                   className = "w-60 rounded border p-3"
                   type="email"
                   name="email"
                   placeholder="Enter your Email"
                   value={formData.email}
                   onChange={handleChange}
                   required
                />

                
<input
  className="w-60 rounded border p-3"
  type="password"
  name="password"
  placeholder="Password (minimum 8 characters)"
  value={formData.password}
  onChange={(e) => {
    setFormData((prev) => ({
      ...prev,
      password: e.target.value
    }));
  }}
  autoComplete="current-password"
  required
/>

                   {message && <p role="alert"> {message} </p>}

                <button className="w-30 rounded bg-green-700 p-3 text-white px-6" type="Submit" >
                    {loading? "logging in....." : "Login"}
                </button>
                <p role="status">{message}</p>


            </form>
        </main>
    )
}
import Link from "next/link";
import Cart from "../app/cart/page.jsx";
import CartIcon from "./page.jsx";
import HomePage from "../app/page.jsx";
import registerPage from "../app/register/page.jsx";
import login from "../app/login/page.jsx";


export default function Navbar() {
    return(
     <nav className="flex flex-row  justify-between rounded-xl items-center bg-green-700 text-white gap-5 border p-10 space-between">
      <div className="flex items-center gap-6 ml-auto">

        <Link href="/HomePage"> HomePage </Link>;
       <Link href="/register"> Register </Link>;
       <Link href="/login"> Login </Link>;
         <CartIcon />
      
      
   
      </div> 
    </nav>
 );
}
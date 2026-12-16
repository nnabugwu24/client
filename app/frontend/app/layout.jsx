
import "./globals.css";
import { CartProvider } from "../context/page.jsx";


export const metadata = {
  title: "client",
  description: "Premium Nigeria Agricultural Products",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
  
    >
         <body >
        <CartProvider>
        {children}
        </CartProvider>
        </body>
    </html>
  );
}

import jwt from "jsonwebtoken";
import User from   "../models/User.js";

export function authenticate (req, res, next)  {
  
    // Change "token" if your existing cookie has another name.
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "please log in to continue",
      });
    }
  try{ 
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
       //const user = await User.findById(decoded.id).select("-password");


    req.user = {
      id: decodec.id,
      role: decoded.role,
    };
     req.user = user;
    next();
  } catch {
    return res.status(401).json({
      message: "Session expired or invalid. Please log in again.",
    });
  }
}
export function requireCustomer(req, res, next) {
    if (req.user?.role !== "customer")
    {
      return res.status(403).json({
        message: "customer access required",
      });
    }
    next()
}



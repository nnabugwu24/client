import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authenticate,requireCustomer } from "../middleware/authMiddleware.js";
import { adminAuth }  from "../middleware/adminAuth.js";

const router = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            password.length < 8 ||
            password.length > 128
        ) {
            return res.status(400).json ({
                message: "Enter a name, valid email and password of at least 8 characters"

            });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const existing = await User.findOne({
            email: normalizedEmail
        });
        if (existing) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }
         const hashedPassword = await bcrypt.hash(password, 12);

         const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
         });

         const token = jwt.sign(
            { id: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
         );
         res.cookie("token" , token, cookieOptions);

         return res.status(201). json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
         });
         await user.save();

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }
        return res.status(500).json({
            message: "Registration failed"
        });
    }
});


router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (
            !user ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const token = jwt.sign(
            { id: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "7d"}
        );

        res.cookie("token" , token, cookieOptions);

        return res.json({
            message: "login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch {
        return res.status(500).json({
            message: "Login failed"
        });
    }

});

router.get("/me", adminAuth , async(req, res) => {
    const user = await User.findById(req.user.id).select(
        "name email"
    );
    if (!user) {
        return res.status(401).json({
            message: "Customer not found"
        });
    }
    res.json({ user });
});

router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        ...cookieOptions,
        maxAge: undefined
    });
    res.json({ message: "Logged out successfully"});
})

export default router;
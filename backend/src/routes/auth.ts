import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../db/pool";

const router = Router();

const registerSchema = z.object({ 
    email: z.string().email(),
    password: z.string().min(8),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});

function signToken(payload: { userId: number; role: "user" | "admin"}) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error ("JWT_SECRET missing");
    return jwt.sign(payload, secret, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid input" });

    const { email, password } = parsed.data;

    try {
        const [existing] = await pool.query<any[]>("SELECT id FROM users WHERE email = ?", [email]);
        if (existing.length > 0) return res.status(400).json({ message: "Email already in use" });

        const passwordHash = await bcrypt.hash(password, 12);
        const [result] = await pool.query<any>(
            "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'user')",
            [email, passwordHash]
        );

        const userId = result.insertId as number;
        const token = signToken({ userId, role: "user" });

        return res.status(201).json({ token });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

router.post("/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid input" });

    const { email, password } = parsed.data;

    try {
        const [rows] = await pool.query<any[]>(
            "SELECT id, password_hash, role FROM users WHERE email = ?",
            [email]
        );
        if (rows.length === 0) return res.status(401).json({ message: "Invalid credentials" });

        const user = rows[0];
        const ok = await bcrypt.compare(password, user.password_hash);
        if (!ok) return res.status(401).json({ message: "Invalid credentials" });

        const token = signToken({ userId: user.id, role: user.role });
        return res.json({ token });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;
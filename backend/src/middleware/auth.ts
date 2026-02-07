import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type AuthUser = {
    userId: number;
    role: "user" | "admin";
};

export interface AuthedRequest extends Request {
    user?: AuthUser;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    const header = req.header("Authorization");
    if (!header?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Missing Authorization header" });
    }

    const token = header.slice("Bearer ".length);
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: "JWT_SECRET missing" });

    try {
        const decoded = jwt.verify(token, secret) as AuthUser;
        req.user = decoded;
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
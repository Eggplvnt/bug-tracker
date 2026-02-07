import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { requireAdmin } from "../middleware/roles";
import commentRoutes from "./comments";

const router = Router();

router.use("/:id/comments", commentRoutes);

router.get("/ping", (_req, res) => res.json({ ok: true }));

const createTicketSchema = z.object({ 
    title: z.string().min(3).max(120),
    description: z.string().min(1),
    priority: z.enum(["low", "medium", "high"]).optional(),
});

// create ticket as a user

router.post("/", requireAuth, async (req: AuthedRequest, res) => {
    const parsed = createTicketSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid input" });

    const { title, description, priority } = parsed.data;

    try {
        const [result] = await pool.query<any>(
            'INSERT INTO tickets (title, description, priority, created_by) VALUES (?, ?, ?, ?)',
            [title, description, priority ?? "medium", req.user!.userId]
        );

        return res.status(201).json({ id: result.insertId });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// List ticket, all for admin, created by user for user

router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (req.user!.role === "admin") {
      const [rows] = await pool.query(
        `SELECT id, title, status, priority, created_by, created_at, updated_at
         FROM tickets
         ORDER BY created_at DESC`
      );
      return res.json({ tickets: rows });
    }

    const [rows] = await pool.query(
      `SELECT id, title, status, priority, created_by, created_at, updated_at
       FROM tickets
       WHERE created_by = ?
       ORDER BY created_at DESC`,
      [req.user!.userId]
    );
    return res.json({ tickets: rows });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const ticketId = Number(req.params.id);
  if (!Number.isFinite(ticketId)) return res.status(400).json({ message: "Invalid ticket id" });

  try {
    const [rows] = await pool.query<any[]>(
      `SELECT id, title, description, status, priority, created_by, created_at, updated_at
       FROM tickets
       WHERE id = ?`,
      [ticketId]
    );

    if (rows.length === 0) return res.status(404).json({ message: "Ticket not found" });

    const ticket = rows[0];
    const isOwner = ticket.created_by === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

    return res.json({ ticket });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// admin update ticket status

const statusSchema = z.object({
  status: z.enum(["open", "in_progress", "resolved"]),
});

router.patch("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid input" });

  const ticketId = Number(req.params.id);
  if (!Number.isFinite(ticketId)) return res.status(400).json({ message: "Invalid ticket id" });

  try {
    const [result] = await pool.query<any>(
      "UPDATE tickets SET status = ? WHERE id = ?",
      [parsed.data.status, ticketId]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Ticket not found" });
    return res.json({ ok: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

const updateTicketSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  description: z.string().min(1).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

router.patch("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const ticketId = Number(req.params.id);
  if (!Number.isFinite(ticketId)) return res.status(400).json({ message: "Invalid ticket id" });

  const parsed = updateTicketSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", issues: parsed.error.issues });
  }

  const { title, description, priority } = parsed.data;
  if (!title && !description && !priority) {
    return res.status(400).json({ message: "No fields provided" });
  }

  try {
    const [rows] = await pool.query<any[]>(
      "SELECT created_by FROM tickets WHERE id = ?",
      [ticketId]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Ticket not found" });

    const isOwner = rows[0].created_by === req.user!.userId;
    const isAdmin = req.user!.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

    const fields: string[] = [];
    const values: any[] = [];

    if (title) { fields.push("title = ?"); values.push(title); }
    if (description) { fields.push("description = ?"); values.push(description); }
    if (priority) { fields.push("priority = ?"); values.push(priority); }

    values.push(ticketId);

    await pool.query(`UPDATE tickets SET ${fields.join(", ")} WHERE id = ?`, values);

    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
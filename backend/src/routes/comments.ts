import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { requireAuth, AuthedRequest } from "../middleware/auth";

const router = Router({ mergeParams: true });

const commentSchema = z.object({
  body: z.string().min(1),
  is_internal: z.boolean().optional(),
});

// POST /tickets/:id/comments
router.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const ticketId = Number(req.params.id);
  if (!Number.isFinite(ticketId)) return res.status(400).json({ message: "Invalid ticket id" });

  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid input", issues: parsed.error.issues });

  const isInternal = parsed.data.is_internal === true;

  // Only admins can create internal comments
  if (isInternal && req.user!.role !== "admin") {
    return res.status(403).json({ message: "Internal comments are admin-only" });
  }

  try {
    // Ensure ticket exists
    const [t] = await pool.query<any[]>("SELECT id FROM tickets WHERE id = ?", [ticketId]);
    if (t.length === 0) return res.status(404).json({ message: "Ticket not found" });

    const [result] = await pool.query<any>(
      `INSERT INTO comments (ticket_id, author_id, body, is_internal)
       VALUES (?, ?, ?, ?)`,
      [ticketId, req.user!.userId, parsed.data.body, isInternal]
    );

    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// GET /tickets/:id/comments
router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const ticketId = Number(req.params.id);
  if (!Number.isFinite(ticketId)) return res.status(400).json({ message: "Invalid ticket id" });

  try {
    // Admin sees all; user sees only public comments
    const isAdmin = req.user!.role === "admin";

    const [rows] = await pool.query(
      `SELECT id, ticket_id, author_id, body, is_internal, created_at
       FROM comments
       WHERE ticket_id = ?
         AND (? = 1 OR is_internal = 0)
       ORDER BY created_at ASC`,
      [ticketId, isAdmin ? 1 : 0]
    );

    return res.json({ comments: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { api } from "../api/client";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved";
  priority: "low" | "medium" | "high";
  created_at: string;
  updated_at: string;
};

type Comment = {
  id: number;
  ticket_id?: number;
  author_id: number;
  body: string;
  is_internal: number | boolean;
  created_at: string;
};

function getAxiosMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export default function TicketDetail() {
  const { id } = useParams();
  const ticketId = Number(id);

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  async function load() {
    if (!Number.isFinite(ticketId)) return;

    setLoading(true);
    setErr(null);

    try {
      const t = await api.get<{ ticket: Ticket }>(`/tickets/${ticketId}`);
      setTicket(t.data.ticket);

      const c = await api.get<{ comments: Comment[] }>(`/tickets/${ticketId}/comments`);
      setComments(c.data.comments ?? []);
    } catch (error: unknown) {
      setErr(getAxiosMessage(error, "Failed to load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  async function postComment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!Number.isFinite(ticketId)) return;

    setPosting(true);
    setErr(null);

    try {
      await api.post(`/tickets/${ticketId}/comments`, { body });
      setBody("");
      await load();
    } catch (error: unknown) {
      setErr(getAxiosMessage(error, "Failed to post comment"));
    } finally {
      setPosting(false);
    }
  }

  if (!Number.isFinite(ticketId)) return <p>Invalid ticket id.</p>;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div>
        <Link to="/tickets" style={{ color: "#2563eb", textDecoration: "none" }}>
          ← Back to tickets
        </Link>
      </div>

      {err && (
        <div
          style={{
            background: "#fff1f2",
            border: "1px solid #fecdd3",
            color: "#9f1239",
            padding: 10,
            borderRadius: 12,
          }}
        >
          {err}
        </div>
      )}

      {loading ? (
        <p>Loading…</p>
      ) : !ticket ? (
        <p>Not found.</p>
      ) : (
        <>
          <div
            style={{
              background: "white",
              border: "1px solid #e7e7ef",
              borderRadius: 16,
              padding: 14,
              boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
            }}
          >
            <h1 style={{ marginTop: 0 }}>{ticket.title}</h1>

            <div style={{ color: "#555", marginBottom: 10 }}>
              Status: <b>{ticket.status}</b> • Priority: <b>{ticket.priority}</b>
            </div>

            <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
              {ticket.description}
            </div>

            <div style={{ marginTop: 10, fontSize: 12, color: "#666" }}>
              Created: {new Date(ticket.created_at).toLocaleString()} • Updated:{" "}
              {new Date(ticket.updated_at).toLocaleString()}
            </div>
          </div>

          <div
            style={{
              background: "white",
              border: "1px solid #e7e7ef",
              borderRadius: 16,
              padding: 14,
              boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
            }}
          >
            <h2 style={{ marginTop: 0, fontSize: 16 }}>Comments</h2>

            {comments.length === 0 ? (
              <p style={{ color: "#555" }}>No comments yet.</p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {comments.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      border: "1px solid #efeff6",
                      borderRadius: 14,
                      padding: 10,
                    }}
                  >
                    <div style={{ fontSize: 12, color: "#6B7280" }}>
                      Author #{c.author_id} •{" "}
                      {new Date(c.created_at).toLocaleString()}
                    </div>
                    <div style={{ marginTop: 6 }}>{c.body}</div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={postComment}
              style={{ display: "grid", gap: 8, marginTop: 12 }}
            >
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={3}
                required
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid #d9d9e3",
                  resize: "vertical",
                }}
                placeholder="Write a comment…"
              />
              <button
                disabled={posting}
                style={{
                  justifySelf: "start",
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid #111",
                  background: "#111",
                  color: "white",
                  cursor: "pointer",
                  opacity: posting ? 0.7 : 1,
                }}
              >
                {posting ? "Posting…" : "Post comment"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

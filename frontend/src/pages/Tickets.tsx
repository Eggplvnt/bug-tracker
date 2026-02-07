import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import axios from "axios";

type Priority = "low" | "medium" | "high";

type Ticket = {
  id: number;
  title: string;
  status: "open" | "in_progress" | "resolved";
  priority: "low" | "medium" | "high";
  updated_at: string;
};

export default function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      const res = await api.get("/tickets");
      setTickets(res.data.tickets ?? []);
    } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
        setErr(error.response?.data?.message ?? error.message ?? "Failed to load tickets");
    } else if (error instanceof Error) {
        setErr(error.message);
    } else {
        setErr("Failed to load tickets");
    }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createTicket(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setErr(null);
    try {
      await api.post("/tickets", { title, description, priority });
      setTitle("");
      setDescription("");
      setPriority("medium");
      await load();
    } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
        setErr(error.response?.data?.message ?? error.message ?? "Failed to create ticket");
    } else if (error instanceof Error) {
        setErr(error.message);
    } else {
        setErr("Failed to create ticket");
    }
    } finally {
      setCreating(false);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 16 }}>
      <div>
        <h1 style={{ marginTop: 0 }}>Tickets</h1>

        {err && (
          <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", color: "#9f1239", padding: 10, borderRadius: 12, marginBottom: 12 }}>
            {err}
          </div>
        )}

        {loading ? (
          <p>Loading…</p>
        ) : tickets.length === 0 ? (
          <p style={{ color: "#555" }}>No tickets yet. Create one on the right.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {tickets.map((t) => (
              <Link
                key={t.id}
                to={`/tickets/${t.id}`}
                style={{
                  textDecoration: "none",
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  color: "#991B1B",       
                  borderRadius: 16,
                  padding: 14,
                  boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{t.title}</div>
                    <div style={{ marginTop: 4, fontSize: 13, color: "#4B5563" }}>
                      Status: {t.status} • Priority: {t.priority}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: "#6B7280", whiteSpace: "nowrap" }}>
                    Updated: {new Date(t.updated_at).toLocaleString()}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <div style={{ background: "white", border: "1px solid #e7e7ef", borderRadius: 16, padding: 14, boxShadow: "0 6px 18px rgba(0,0,0,0.04)" }}>
          <h2 style={{ marginTop: 0, fontSize: 16 }}>Create ticket</h2>

          <form onSubmit={createTicket} style={{ display: "grid", gap: 10 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 13, color: "#333" }}>Title</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={3}
                style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #d9d9e3" }}
              />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 13, color: "#333" }}>Description</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #d9d9e3", resize: "vertical" }}
              />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 13, color: "#333" }}>Priority</span>
              <select
                value={priority}
                onChange={(e) => {
                const value = e.target.value;
                if (value === "low" || value === "medium" || value === "high") {
                    setPriority(value);
                }
                }}
                style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #d9d9e3" }}
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </label>

            <button
              disabled={creating}
              style={{
                marginTop: 6,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #111",
                background: "#111",
                color: "white",
                cursor: "pointer",
                opacity: creating ? 0.7 : 1
              }}
            >
              {creating ? "Creating…" : "Create"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

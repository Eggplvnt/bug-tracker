import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/useAuth";
import axios from "axios";


export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { setToken } = useAuth();
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const url = mode === "login" ? "/auth/login" : "/auth/register";
      const res = await api.post(url, { email, password });
      setToken(res.data.token);
      navigate("/tickets");
    } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
        setErr(error.response?.data?.message ?? error.message ?? "Request failed");
    } else if (error instanceof Error) {
        setErr(error.message);
    } else {
        setErr("Request failed");
    }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: "48px auto" }}>
      <div style={{ background: "white", border: "1px solid #e7e7ef", borderRadius: 16, padding: 18, boxShadow: "0 6px 18px rgba(0,0,0,0.05)" }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>{mode === "login" ? "Login" : "Create account"}</h1>
        <p style={{ marginTop: 6, color: "#555" }}>
          Use your backend API with JWT auth.
        </p>

        <form onSubmit={submit} style={{ display: "grid", gap: 10, marginTop: 12 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 13, color: "#333" }}>Email</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #d9d9e3" }}
              placeholder="you@example.com"
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 13, color: "#333" }}>Password</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #d9d9e3" }}
              placeholder="min 8 characters"
            />
          </label>

          {err && (
            <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", color: "#9f1239", padding: 10, borderRadius: 12 }}>
              {err}
            </div>
          )}

          <button
            disabled={loading}
            style={{
              marginTop: 6,
              padding: "10px 12px",
              borderRadius: 12,
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              color: "#991B1B",
              cursor: "pointer",
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Working..." : (mode === "login" ? "Login" : "Register")}
          </button>
        </form>

        <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "#555", fontSize: 13 }}>
            {mode === "login" ? "No account?" : "Already have an account?"}
          </span>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            style={{ border: "none", background: "transparent", color: "#2563eb", cursor: "pointer", padding: 6 }}
          >
            {mode === "login" ? "Register" : "Login"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";



export default function Layout() {
  const { isAuthed, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "#F9FAFB", color: "#111827" }}>
      <header style={{ background: "white", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ maxWidth: 980, margin: "0 auto", padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link to="/" style={{ textDecoration: "none", color: "#111", fontWeight: 700 }}>
            Bug Tracker
          </Link>

          <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {isAuthed ? (
              <>
                <Link to="/tickets" style={{ textDecoration: "none", color: "#2563EB", fontWeight: 500 }}>Tickets</Link>
                <button
                  onClick={() => { logout(); navigate("/login"); }}
                  style={{
                    border: "1px solid #ddd",
                    background: "white",
                    padding: "8px 10px",
                    borderRadius: 10,
                    cursor: "pointer"
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" style={{ textDecoration: "none", color: "#333" }}>Login</Link>
            )}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 980, margin: "0 auto", padding: "22px 16px" }}>
        <Outlet />
      </main>
    </div>
  );
}


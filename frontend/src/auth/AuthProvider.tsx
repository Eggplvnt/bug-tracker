import { useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import type { AuthContextValue } from "./AuthContext";


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(
    localStorage.getItem("token")
  );

  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) localStorage.setItem("token", t);
    else localStorage.removeItem("token");
  };

  const logout = () => setToken(null);

  const value: AuthContextValue = useMemo(
    () => ({ token, isAuthed: !!token, setToken, logout }),
    [token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

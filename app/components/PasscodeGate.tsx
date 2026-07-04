"use client";
import { useState, useEffect } from "react";

// Stores the passcode in this browser's localStorage once entered correctly,
// so you don't have to retype it every visit — but it's still checked
// against the server on every load/save, so a wrong/missing code can't
// read or write your data even if someone finds the URL.
const LS_KEY = "24mi_passcode";

export default function PasscodeGate({
  children,
}: {
  children: (passcode: string) => React.ReactNode;
}) {
  const [passcode, setPasscode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) verify(saved);
    else setChecking(false);
  }, []);

  async function verify(code: string) {
    setChecking(true);
    setError(false);
    try {
      const res = await fetch("/api/data", {
        headers: { "x-dashboard-passcode": code },
      });
      if (res.status === 401) {
        setError(true);
        localStorage.removeItem(LS_KEY);
        setPasscode(null);
      } else {
        localStorage.setItem(LS_KEY, code);
        setPasscode(code);
      }
    } catch {
      setError(true);
    } finally {
      setChecking(false);
    }
  }

  if (checking) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#181818", color: "#9A8A92", fontFamily: "sans-serif" }}>
        Loading…
      </div>
    );
  }

  if (!passcode) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#181818", fontFamily: "sans-serif" }}>
        <form
          onSubmit={(e) => { e.preventDefault(); verify(input.trim()); }}
          style={{ display: "flex", flexDirection: "column", gap: 12, width: 280 }}
        >
          <div style={{ color: "#F5F0F3", fontSize: 20, marginBottom: 8, fontFamily: "Georgia, serif" }}>24み</div>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter passcode"
            autoFocus
            style={{ background: "#282828", border: "1px solid #333", borderRadius: 8, color: "#F5F0F3", padding: "10px 14px", fontSize: 14, outline: "none" }}
          />
          <button
            type="submit"
            style={{ background: "#F2A8C41A", border: "1px solid #F2A8C445", borderRadius: 8, color: "#F2A8C4", padding: "10px 14px", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
          >
            Enter
          </button>
          {error && <div style={{ color: "#E08898", fontSize: 12, lineHeight: 1.5 }}>Wrong passcode. If you're sure it's right, check for a stray space or newline at the end of DASHBOARD_PASSCODE in Vercel's Environment Variables — that's the most common cause.</div>}
        </form>
      </div>
    );
  }

  return <>{children(passcode)}</>;
}

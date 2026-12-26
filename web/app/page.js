"use client";

import { useEffect, useState } from "react";
import { LuFiles, LuLoaderCircle, LuMessageSquare } from "react-icons/lu";
import Chat from "../components/Chat";
import Documents from "../components/Documents";
import Header from "../components/Header";
import { api } from "./api";

export default function Home() {
  const [email, setEmail] = useState(null);
  const [error, setError] = useState("");
  const [view, setView] = useState("chat"); // which panel a phone shows

  // request() redirects to /login if there is no session.
  useEffect(() => {
    api("/auth/me").then((user) => setEmail(user.email), (e) => setError(e.message));
  }, []);

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch (e) {
      setError(e.message);
    }
  }

  if (!email)
    return (
      <main className="centered">
        {error ? <p className="error" role="alert">{error}</p> : <LuLoaderCircle className="spin" aria-label="Loading" />}
      </main>
    );

  return (
    <div className="app">
      <Header email={email} onLogout={logout} />
      {error && <p className="error" role="alert">{error}</p>}
      <nav className="tabs">
        <button aria-pressed={view === "chat"} onClick={() => setView("chat")}>
          <LuMessageSquare aria-hidden /> Chat
        </button>
        <button aria-pressed={view === "documents"} onClick={() => setView("documents")}>
          <LuFiles aria-hidden /> Documents
        </button>
      </nav>
      {/* Both stay mounted, so switching tabs keeps the conversation. */}
      <main className={`workspace show-${view}`}>
        <Documents />
        <Chat />
      </main>
    </div>
  );
}

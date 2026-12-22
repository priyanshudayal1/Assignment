"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import Chat from "./Chat";
import Documents from "./Documents";

export default function Home() {
  const [email, setEmail] = useState(null);
  const [error, setError] = useState("");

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

  if (!email) return <main className="login">{error ? <p className="error">{error}</p> : <p>Loading…</p>}</main>;

  return (
    <>
      <header>
        <strong>DocChat</strong>
        <span className="email">{email}</span>
        <button className="link" onClick={logout}>Log out</button>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      <main className="columns">
        <Documents />
        <Chat />
      </main>
    </>
  );
}

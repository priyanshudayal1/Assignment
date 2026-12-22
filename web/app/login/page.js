"use client";

import { useState } from "react";
import { api, json } from "../api";

export default function Login() {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    setBusy(true);
    setError("");
    try {
      await api(`/auth/${signup ? "signup" : "login"}`, json(Object.fromEntries(form)));
      window.location.href = "/";
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <h1>DocChat</h1>
      <p>Ask questions about your own documents.</p>
      <form method="post" onSubmit={submit}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? 8 : undefined}
            required
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Please wait…" : signup ? "Sign up" : "Log in"}</button>
      </form>
      <button className="link" onClick={() => { setSignup(!signup); setError(""); }}>
        {signup ? "I already have an account" : "Create an account"}
      </button>
    </main>
  );
}

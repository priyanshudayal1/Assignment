"use client";

import { useState } from "react";
import { LuLoaderCircle, LuLock, LuMail } from "react-icons/lu";
import { api, json } from "../app/api";

export default function LoginForm() {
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
    <div className="auth">
      <h2>{signup ? "Create your account" : "Log in"}</h2>
      <form method="post" onSubmit={submit}>
        <label>
          Email
          <span className="field">
            <LuMail aria-hidden />
            <input name="email" type="email" autoComplete="email" required />
          </span>
        </label>
        <label>
          Password
          <span className="field">
            <LuLock aria-hidden />
            <input
              name="password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 8 : undefined}
              required
            />
          </span>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy && <LuLoaderCircle aria-hidden className="spin" />}
          {busy ? "Please wait…" : signup ? "Sign up" : "Log in"}
        </button>
      </form>
      <button className="link" onClick={() => { setSignup(!signup); setError(""); }}>
        {signup ? "I already have an account" : "Create an account"}
      </button>
    </div>
  );
}

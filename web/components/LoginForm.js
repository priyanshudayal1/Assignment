"use client";

import { useState } from "react";
import { LuLoaderCircle } from "react-icons/lu";
import { api, json } from "../app/api";

const FIELD =
  "mt-1.5 block h-12 w-full rounded bg-white px-3 text-base text-ink outline-offset-2 transition-shadow focus-visible:outline-white";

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
    <div className="mt-8 max-w-sm lg:mt-12">
      {/* method="post" keeps the password out of the URL if scripts have not loaded yet. */}
      <form method="post" onSubmit={submit} className="space-y-4">
        <label className="block">
          Email
          <input name="email" type="email" autoComplete="email" spellCheck={false} required className={FIELD} />
        </label>
        <label className="block">
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? 8 : undefined}
            required
            className={FIELD}
          />
          {signup && <span className="mt-1.5 block animate-rise text-white/80">At least 8 characters</span>}
        </label>
        {error && (
          <p role="alert" className="animate-rise rounded bg-white px-3 py-2 text-alarm">{error}</p>
        )}
        <button
          disabled={busy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded bg-ink font-bold transition hover:bg-black active:scale-[0.98] disabled:opacity-80"
        >
          {busy && <LuLoaderCircle aria-hidden className="animate-spin" />}
          {signup ? "Sign up" : "Log in"}
        </button>
      </form>
      <button
        className="mt-3 min-h-11 underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
        onClick={() => { setSignup(!signup); setError(""); }}
      >
        {signup ? "I already have an account" : "Create an account"}
      </button>
    </div>
  );
}

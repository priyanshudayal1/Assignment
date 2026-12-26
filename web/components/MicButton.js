"use client";

import { useEffect, useRef, useState } from "react";
import { LuLoaderCircle, LuMic, LuSquare } from "react-icons/lu";
import { api } from "../app/api";

const MAX_MS = 30_000;

export default function MicButton({ onText, onError }) {
  const [state, setState] = useState("idle"); // idle | starting | recording | transcribing
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef(null);

  useEffect(() => {
    if (state !== "recording") return;
    setSeconds(0);
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [state]);

  // Release the microphone if the page goes away mid-recording.
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  async function start() {
    onError("");
    // Browsers expose the microphone only on localhost or HTTPS.
    if (!navigator.mediaDevices?.getUserMedia)
      return onError("Recording is not available. Use HTTPS or localhost.");
    // Disable the button while the permission prompt is open, or a second click starts a
    // second recording that Stop cannot reach.
    setState("starting");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      setState("idle");
      return onError(e.name === "NotAllowedError" ? "Microphone access was denied." : "No microphone found.");
    }

    const chunks = [];
    const active = new MediaRecorder(stream);
    const timer = setTimeout(() => active.state === "recording" && active.stop(), MAX_MS);
    active.ondataavailable = (e) => chunks.push(e.data);
    active.onstop = async () => {
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      setState("transcribing");
      const body = new FormData();
      body.append("audio", new Blob(chunks, { type: active.mimeType }), "question");
      try {
        const { text } = await api("/transcribe", { method: "POST", body });
        if (text) onText(text);
        else onError("Nothing was heard. Please try again.");
      } catch (e) {
        onError(e.message);
      }
      setState("idle");
    };
    recorder.current = active;
    active.start();
    setState("recording");
  }

  const recording = state === "recording";
  return (
    <button
      type="button"
      onClick={recording ? () => recorder.current.stop() : start}
      disabled={state === "starting" || state === "transcribing"}
      aria-label={recording ? "Stop recording" : state === "transcribing" ? "Writing down your question…" : "Record a question"}
      className={`flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded text-xl transition-colors ${
        recording ? "bg-alarm px-3 text-white" : "hover:bg-wash"
      }`}
    >
      {state === "idle" && <LuMic aria-hidden />}
      {recording && (
        <>
          <LuSquare aria-hidden className="animate-pulse fill-current text-base" />
          <span aria-hidden className="text-base tabular-nums">0:{String(seconds).padStart(2, "0")} / 0:30</span>
        </>
      )}
      {(state === "starting" || state === "transcribing") && <LuLoaderCircle aria-hidden className="animate-spin" />}
    </button>
  );
}

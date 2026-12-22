"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "./api";

const MAX_MS = 30_000;

export default function MicButton({ onText, onError }) {
  const [state, setState] = useState("idle"); // idle | recording | transcribing
  const recorder = useRef(null);

  // Release the microphone if the page goes away mid-recording.
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  async function start() {
    onError("");
    // Browsers expose the microphone only on localhost or HTTPS.
    if (!navigator.mediaDevices?.getUserMedia)
      return onError("Recording is not available. Use HTTPS or localhost.");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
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

  return (
    <button
      type="button"
      className={state === "recording" ? "recording" : "secondary"}
      onClick={state === "recording" ? () => recorder.current.stop() : start}
      disabled={state === "transcribing"}
      aria-label={state === "recording" ? "Stop recording" : "Record a question"}
    >
      {state === "idle" ? "🎤" : state === "recording" ? "Stop" : "…"}
    </button>
  );
}

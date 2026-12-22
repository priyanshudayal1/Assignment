"use client";

import { useEffect, useRef, useState } from "react";
import { json, request } from "./api";
import MicButton from "./MicButton";

/** Reads the server-sent events of an answer and calls onEvent for each one. */
async function readEvents(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop(); // the last part may be half an event
    for (const part of parts) onEvent(JSON.parse(part.slice("data: ".length)));
  }
}

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [micError, setMicError] = useState("");
  const end = useRef(null);

  // Keep the newest text in view while an answer streams in.
  useEffect(() => {
    if (messages.length) end.current.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const updateLast = (change) =>
    setMessages((all) => [...all.slice(0, -1), change(all[all.length - 1])]);

  async function ask(event) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setQuestion("");
    setMicError("");
    setBusy(true);
    setMessages((all) => [...all, { question: text, answer: "", sources: [] }]);

    let finished = false;
    try {
      const response = await request("/ask", json({ question: text }));
      await readEvents(response, (e) => {
        if (e.type === "text") updateLast((m) => ({ ...m, answer: m.answer + e.text }));
        if (e.type === "source") updateLast((m) => ({ ...m, sources: [...m.sources, e] }));
        if (e.type === "error") updateLast((m) => ({ ...m, error: e.message }));
        if (e.type === "done" || e.type === "error") finished = true;
      });
      if (!finished) throw new Error("The answer was cut off. Please try again.");
    } catch (e) {
      updateLast((m) => ({ ...m, error: e.message }));
    }
    setBusy(false);
  }

  return (
    <section className="chat">
      <h2>Chat</h2>
      <div className="messages" aria-live="polite">
        {messages.length === 0 && <p className="muted">Ask a question about your documents.</p>}
        {messages.map((message, i) => (
          <article key={i}>
            <p className="question">{message.question}</p>
            <p className="answer">{message.answer || (!message.error && "Thinking…")}</p>
            {message.error && <p className="error" role="alert">{message.error}</p>}
            {message.sources.map((source) => (
              <details key={source.number}>
                <summary>[{source.number}] {source.name}</summary>
                <blockquote>{source.passage}</blockquote>
              </details>
            ))}
          </article>
        ))}
        <div ref={end} className="end" />
      </div>
      {micError && <p className="error" role="alert">{micError}</p>}
      <form onSubmit={ask}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type or record a question"
          aria-label="Question"
          maxLength={1000}
        />
        <MicButton
          onText={(text) => { setMicError(""); setQuestion(text); }}
          onError={setMicError}
        />
        <button disabled={busy || !question.trim()}>{busy ? "…" : "Send"}</button>
      </form>
    </section>
  );
}

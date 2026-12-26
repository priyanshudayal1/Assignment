"use client";

import { useEffect, useRef, useState } from "react";
import { json, request } from "../app/api";
import Composer from "./Composer";
import Message from "./Message";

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
    <section className="chat" aria-label="Chat">
      <div className="messages" aria-live="polite">
        <div className="thread">
          {messages.length === 0 && (
            <div className="empty">
              <h1>Ask your documents</h1>
              <p>Every answer shows the passage it came from. If your files don’t say, you’ll be told.</p>
            </div>
          )}
          {messages.map((message, i) => (
            <Message key={i} message={message} />
          ))}
          <div ref={end} />
        </div>
      </div>
      <div className="dock">
        {micError && <p className="error" role="alert">{micError}</p>}
        <Composer
          question={question}
          busy={busy}
          onChange={setQuestion}
          onSubmit={ask}
          onMicText={(text) => { setMicError(""); setQuestion(text); }}
          onMicError={setMicError}
        />
      </div>
    </section>
  );
}

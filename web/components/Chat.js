"use client";

import { useEffect, useRef, useState } from "react";
import { json, request } from "../app/api";
import { citedLine } from "./claims";
import Composer from "./Composer";
import EmptyChat from "./EmptyChat";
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

export default function Chat({ library, onOpen, openSource, className }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [micError, setMicError] = useState("");
  const [heard, setHeard] = useState(false); // the question came from the microphone
  const input = useRef(null);
  const end = useRef(null);

  // Keep the newest text in view while an answer streams in.
  useEffect(() => {
    if (messages.length) end.current.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const updateLast = (change) =>
    setMessages((all) => [...all.slice(0, -1), change(all[all.length - 1])]);

  function write(text, fromMic = false) {
    setQuestion(text);
    setHeard(fromMic);
    setMicError("");
  }

  async function ask(text) {
    if (busy) return;
    if (!text) return input.current.focus();
    write("");
    setBusy(true);
    setMessages((all) => [...all, { question: text, answer: "", sources: [], done: false }]);

    let finished = false;
    let first = null;
    let answer = "";
    try {
      const response = await request("/ask", json({ question: text }));
      await readEvents(response, (e) => {
        if (e.type === "status" && e.step === "read") updateLast((m) => ({ ...m, found: e }));
        if (e.type === "text") {
          answer += e.text;
          updateLast((m) => ({ ...m, answer: m.answer + e.text }));
        }
        if (e.type === "source") {
          const source = { ...e, line: citedLine(answer, e) }; // sources come after all the text
          first ??= source;
          updateLast((m) => ({ ...m, sources: [...m.sources, source] }));
        }
        if (e.type === "error") updateLast((m) => ({ ...m, error: e.message }));
        if (e.type === "done" || e.type === "error") finished = true;
      });
      if (!finished) throw new Error("The answer was cut off. Please try again.");
      // With room for both, show the proof next to the answer (lg in Tailwind).
      if (first && window.matchMedia("(min-width: 64rem)").matches) onOpen({ ...first, auto: true });
    } catch (e) {
      updateLast((m) => ({ ...m, error: e.message }));
    }
    updateLast((m) => ({ ...m, done: true }));
    setBusy(false);
  }

  return (
    <section aria-label="Chat" className={`flex min-h-0 min-w-0 flex-col bg-white shadow-sheet max-md:mx-3 md:mr-5 ${className}`}>
      <div className="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        <div className="mx-auto max-w-2xl space-y-12 px-5 py-8 sm:px-8">
          {messages.length === 0 && <EmptyChat library={library} onAsk={ask} />}
          {messages.map((message, i) => (
            <Message key={i} message={message} onOpen={onOpen} openSource={openSource} />
          ))}
          <div ref={end} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-2xl px-3 pb-3 sm:px-8 sm:pb-5">
        {micError && <p role="alert" className="mb-2 animate-rise text-alarm">{micError}</p>}
        {heard && <p role="status" className="mb-2 animate-rise text-soft">Check the words, then send.</p>}
        <Composer
          inputRef={input}
          question={question}
          busy={busy}
          onChange={(text) => write(text)}
          onSubmit={(event) => { event.preventDefault(); ask(question.trim()); }}
          onMicText={(text) => { write(text, true); input.current.focus(); }}
          onMicError={setMicError}
        />
      </div>
    </section>
  );
}

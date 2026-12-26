"use client";

import { useEffect, useRef, useState } from "react";
import { LuX } from "react-icons/lu";
import { api } from "../app/api";
import Marked from "./Marked";
import { tone } from "./tones";

/** The document itself, with the cited passage marked. A side sheet on wide screens, else full screen. */
export default function Reader({ source, open, onClose }) {
  const [loaded, setLoaded] = useState(null); // { id, text } or { id, error }
  const mark = useRef(null);
  const closeButton = useRef(null);
  const id = source?.document_id;
  const ready = loaded?.id === id ? loaded : null;

  useEffect(() => {
    if (!open || !id) return;
    let current = true;
    setLoaded((previous) => (previous?.id === id && previous.text ? previous : null));
    api(`/documents/${id}`).then(
      // Same line endings as the passages, which are cut from the text after this change.
      (document) => current && setLoaded({ id, text: document.content.replaceAll("\r\n", "\n") }),
      (e) => current && setLoaded({ id, error: e.message }),
    );
    return () => { current = false; };
  }, [id, open]);

  // Bring the passage into view once the text is there.
  useEffect(() => {
    if (open) mark.current?.scrollIntoView({ block: "center" });
  }, [open, source, ready?.text]);

  useEffect(() => {
    if (!open) return;
    // An answer opens the reader by itself; only a click should move the focus here.
    if (!source.auto) closeButton.current.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, source, onClose]);

  return (
    <aside
      aria-label="Document"
      inert={!open}
      className={`flex min-w-0 flex-col overflow-hidden bg-white shadow-sheet transition-[translate,opacity] duration-500 ease-out max-lg:fixed max-lg:inset-0 max-lg:z-10 md:max-lg:left-auto md:max-lg:w-3/4 lg:mr-5 ${
        open ? "" : "opacity-0 max-lg:translate-y-full md:max-lg:translate-x-full md:max-lg:translate-y-0"
      }`}
    >
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-rule pr-2 pl-6">
        <h2 className="min-w-0 flex-1 truncate font-bold">{source?.name}</h2>
        <button
          ref={closeButton}
          onClick={onClose}
          aria-label="Close document"
          className="grid size-11 place-items-center rounded text-xl transition-colors hover:bg-wash"
        >
          <LuX aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto scroll-smooth px-6 py-8 font-read text-lg leading-relaxed wrap-anywhere whitespace-pre-wrap sm:px-10">
        {!ready && <TextSkeleton />}
        {ready?.error && (
          <div className="font-ui text-base">
            <p role="alert" className="text-alarm">{ready.error}</p>
            {source.passage && (
              <>
                <p className="mt-4 text-soft">It may have been deleted. This is the passage the answer used:</p>
                <blockquote className="mt-2 font-read text-lg">{source.passage}</blockquote>
              </>
            )}
          </div>
        )}
        {ready?.text && <Marked key={`${source.number}-${source.passage}`} text={ready.text} passage={source.passage} line={source.line} style={tone(source.number ?? 1)} markRef={mark} />}
      </div>
    </aside>
  );
}

function TextSkeleton() {
  return (
    <div role="status" aria-label="Opening document…" className="space-y-4">
      {["w-1/2", "w-full", "w-11/12", "w-full", "w-2/3"].map((width, i) => (
        <div key={i} className={`h-4 animate-pulse rounded-sm bg-rule ${width}`} />
      ))}
    </div>
  );
}

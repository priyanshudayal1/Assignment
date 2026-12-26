"use client";

import { useState } from "react";
import Marked from "./Marked";
import { SAMPLE_NAME, SAMPLE_QUESTIONS, SAMPLE_TEXT } from "./sample";
import { tone } from "./tones";

/** The product in miniature: pick a question and see the line that answers it. */
export default function LoginDemo() {
  const [picked, setPicked] = useState(0);
  const { answer, quote } = SAMPLE_QUESTIONS[picked];

  return (
    <section aria-label="Try it on a sample lease" className="flex flex-col">
      <div className="flex flex-wrap gap-2">
        {SAMPLE_QUESTIONS.map(({ question }, i) => (
          <button
            key={question}
            aria-pressed={i === picked}
            onClick={() => setPicked(i)}
            className="min-h-11 rounded border border-white/40 px-3 text-left transition-colors hover:border-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-ink"
          >
            {question}
          </button>
        ))}
      </div>
      <p key={picked} aria-live="polite" className="mt-6 min-h-16 animate-rise font-read text-xl leading-snug sm:text-2xl">
        {answer}
      </p>
      <div className="mt-4 flex-1 bg-white px-6 pt-6 pb-10 text-ink shadow-sheet sm:px-10">
        <p className="border-b border-rule pb-3 text-soft">{SAMPLE_NAME}</p>
        <div key={picked} className="mt-5 font-read leading-relaxed whitespace-pre-wrap sm:text-lg">
          <Marked text={SAMPLE_TEXT.trim()} passage={quote} style={tone(picked + 1)} />
        </div>
      </div>
    </section>
  );
}

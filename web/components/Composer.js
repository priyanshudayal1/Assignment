import { LuArrowUp, LuLoaderCircle } from "react-icons/lu";
import MicButton from "./MicButton";

export default function Composer({ inputRef, question, busy, onChange, onSubmit, onMicText, onMicError }) {
  function onKeyDown(event) {
    // isComposing: Enter is also used to confirm a word in some keyboards.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form.requestSubmit();
  }

  return (
    <form onSubmit={onSubmit} className="flex items-end gap-1 rounded border border-soft p-1.5 transition-shadow focus-within:border-desk focus-within:ring-2 focus-within:ring-desk">
      <textarea
        ref={inputRef}
        rows={1}
        value={question}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Type or record a question…"
        aria-label="Question"
        maxLength={1000}
        className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none px-2.5 py-2.5 text-base outline-none placeholder:text-soft"
      />
      <MicButton onText={onMicText} onError={onMicError} />
      <button disabled={busy} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded bg-desk text-xl text-white transition hover:bg-desk-deep active:scale-95 disabled:opacity-60">
        {busy ? <LuLoaderCircle aria-hidden className="animate-spin" /> : <LuArrowUp aria-hidden />}
      </button>
    </form>
  );
}

import { LuArrowUp, LuLoaderCircle } from "react-icons/lu";
import MicButton from "./MicButton";

export default function Composer({ question, busy, onChange, onSubmit, onMicText, onMicError }) {
  return (
    <form className="composer" onSubmit={onSubmit}>
      <input
        value={question}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type or record a question"
        aria-label="Question"
        maxLength={1000}
      />
      <MicButton onText={onMicText} onError={onMicError} />
      <button className="icon primary" disabled={busy || !question.trim()} aria-label="Send">
        {busy ? <LuLoaderCircle aria-hidden className="spin" /> : <LuArrowUp aria-hidden />}
      </button>
    </form>
  );
}

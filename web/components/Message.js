import { LuFileText } from "react-icons/lu";

/** Opens the passage a citation points to. */
function showSource(event, number) {
  const source = event.currentTarget.closest("article").querySelector(`[data-source="${number}"]`);
  source.open = true;
  source.querySelector("summary").focus();
}

/** The answer text, with each [n] that has a passage turned into a button. */
function Answer({ text, sources }) {
  const known = new Set(sources.map((source) => source.number));
  return text.split(/(\[[\d,\s]+\])/).map((part, i) => {
    if (i % 2 === 0) return part;
    const numbers = part.match(/\d+/g).map(Number);
    if (!numbers.every((n) => known.has(n))) return part;
    return numbers.map((n) => (
      <button key={`${i}-${n}`} type="button" className="cite" onClick={(e) => showSource(e, n)} aria-label={`Show source ${n}`}>
        {n}
      </button>
    ));
  });
}

export default function Message({ message }) {
  return (
    <article>
      <p className="question">{message.question}</p>
      {message.answer ? (
        <p className="answer"><Answer text={message.answer} sources={message.sources} /></p>
      ) : (
        !message.error && <p className="thinking">Reading your documents…</p>
      )}
      {message.error && <p className="error" role="alert">{message.error}</p>}
      {message.sources.map((source) => (
        <details key={source.number} data-source={source.number}>
          <summary>
            <span className="cite">{source.number}</span>
            <LuFileText aria-hidden />
            {source.name}
          </summary>
          <blockquote>{source.passage}</blockquote>
        </details>
      ))}
    </article>
  );
}

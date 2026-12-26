import { splitClaims } from "./claims";
import { tone } from "./tones";

const CHIP = "ml-0.5 inline-flex h-6 min-w-6 items-center justify-center rounded-sm px-1 align-[1px] font-ui text-sm font-bold";

/** The answer. Once its sources arrive, each cited sentence is marked in its source's colour. */
function Answer({ message, onOpen }) {
  const sources = new Map(message.sources.map((source) => [source.number, source]));
  // While streaming, hide a citation that has only half arrived.
  const text = message.done ? message.answer : message.answer.replace(/\[[\d,\s]*$/, "");

  return splitClaims(text).map(({ before, claim, gap, numbers }, i) => {
    const known = numbers.filter((n) => sources.has(n));
    return (
      <span key={i}>
        {before}
        {known.length ? <mark style={tone(known[0])} className="ink-under animate-sweep">{claim}</mark> : claim}
        {gap}
        {known.map((n) => (
          <button key={n} style={tone(n)} onClick={() => onOpen(sources.get(n))} aria-label={`Show source ${n} in the document`} className={`${CHIP} bg-(--tone) transition-transform hover:scale-115`}>
            {n}
          </button>
        ))}
        {!message.done && !known.length && numbers.map((n) => <span key={n} className={`${CHIP} bg-wash text-soft`}>{n}</span>)}
      </span>
    );
  });
}

/** Lines of text with a marker running over them. */
function Reading() {
  return (
    <div role="status" className="animate-rise space-y-3" style={tone(1)}>
      <p className="text-soft">Reading your documents…</p>
      {["w-full", "w-11/12", "w-3/5"].map((width, i) => (
        <div key={i} className={`h-3 rounded-sm bg-wash ${width}`}>
          <div className="h-full origin-left animate-reading rounded-sm bg-(--tone)" style={{ animationDelay: `${i * 250}ms` }} />
        </div>
      ))}
    </div>
  );
}

export default function Message({ message, onOpen, openSource }) {
  const { question, answer, sources, error, done } = message;
  return (
    <article className="animate-rise space-y-4 wrap-anywhere">
      <h3 className="font-bold">{question}</h3>
      {answer ? (
        <p className="font-read text-lg leading-8 whitespace-pre-wrap"><Answer message={message} onOpen={onOpen} /></p>
      ) : (
        !error && <Reading />
      )}
      {error && <p role="alert" className="text-alarm">{error}</p>}
      {done && !error && sources.length === 0 && (
        <p className="animate-rise border-l-4 border-rule pl-3 text-soft">
          Try other words, or upload the document that covers this.
        </p>
      )}
      {sources.length > 0 && (
        <ul aria-label="Sources" className="space-y-2">
          {sources.map((source) => (
            <li key={source.number} style={{ ...tone(source.number), animationDelay: `${source.number * 60}ms` }} className="animate-rise">
              <button
                onClick={() => onOpen(source)}
                aria-current={openSource?.passage === source.passage && openSource?.number === source.number}
                className="flex w-full gap-3 border-l-8 border-(--tone) bg-wash py-2.5 pr-3 pl-3 text-left transition-colors hover:bg-rule aria-[current=true]:bg-rule"
              >
                <span className="font-bold">{source.number}</span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">{source.name}</span>
                  <span className="mt-0.5 line-clamp-2 font-read text-soft">{source.line ?? source.passage}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

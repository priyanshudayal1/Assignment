import { useEffect, useRef } from "react";
import { LuFileSearch } from "react-icons/lu";
import { splitClaims } from "./claims";
import Steps from "./Steps";
import { tone } from "./tones";
import { useSmoothText } from "./useSmoothText";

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

export default function Message({ message, onOpen, openSource }) {
  const { question, answer, sources, error, found } = message;
  // [0] is the server's mark for small talk; it is not a citation to show.
  const clean = answer.replace(/\s*\[0\]/g, "");
  const text = useSmoothText(clean);
  // The answer counts as finished once the last character is on screen.
  const done = message.done && text.length === clean.length;
  const bottom = useRef(null);

  useEffect(() => {
    if (text && !done) bottom.current.scrollIntoView({ block: "nearest" });
  }, [text, done]);

  return (
    <article className="animate-rise space-y-5 wrap-anywhere">
      <div className="flex justify-end">
        <h3 className="max-w-[85%] rounded-2xl rounded-br-sm bg-desk px-4 py-2.5 text-white">
          <span className="sr-only">You asked: </span>
          {question}
        </h3>
      </div>
      <div className="flex gap-3">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-rule bg-wash text-desk">
          <LuFileSearch />
        </span>
        <div className="min-w-0 flex-1 space-y-4">
          <p className="font-bold">Dex</p>
          {!error && <Steps found={found} writing={!!text} done={done} />}
          {text && (
            <p className="font-read text-lg leading-8 whitespace-pre-wrap">
              <Answer message={{ ...message, answer: text, done }} onOpen={onOpen} />
              {!done && <span aria-hidden className="ml-0.5 inline-block h-5 w-2 animate-pulse bg-desk align-[-3px]" />}
            </p>
          )}
          {error && <p role="alert" className="text-alarm">{error}</p>}
          {done && !error && /^I couldn.t find that/.test(answer) && (
            <p className="animate-rise border-l-4 border-rule pl-3 text-soft">
              Try other words, or upload the document that covers this.
            </p>
          )}
          {done && sources.length > 0 && (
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
          <div ref={bottom} />
        </div>
      </div>
    </article>
  );
}

import { LuCheck, LuChevronRight, LuLoaderCircle } from "react-icons/lu";

/** "a.md", "a.md and b.md", "a.md and 2 more" */
const list = (names) =>
  names.length < 3 ? names.join(" and ") : `${names[0]} and ${names.length - 1} more`;

/** What the search returned, numbered like the citations in the answer. Each opens to its full text. */
const Passages = ({ chunks }) => (
  <ol aria-label="Retrieved passages" className="mt-2 space-y-1">
    {chunks.map(({ name, text }, i) => (
      <li key={i}>
        <details className="bg-wash px-2 py-1 text-soft">
          <summary className="truncate">
            <b>{i + 1}</b> {name}: {text}
          </summary>
          <p className="mt-1 font-read whitespace-pre-wrap">{text}</p>
        </details>
      </li>
    ))}
  </ol>
);

/**
 * What is happening while an answer is made. Each step follows something the server really did:
 * `found` arrives after the search, `writing` starts with the first words.
 */
export default function Steps({ found, writing, done }) {
  const read = found && `${found.passages} ${found.passages === 1 ? "passage" : "passages"} from ${list(found.documents)}`;
  const steps = [
    { label: "Searching your documents", finished: !!found || writing },
    found && { label: `Reading ${read}`, finished: writing, chunks: found.chunks },
    writing && { label: "Writing the answer", finished: done },
  ].filter(Boolean);

  const items = (
    <ol className="space-y-2">
      {steps.map(({ label, finished, chunks }) => (
        <li key={label} className="flex animate-rise items-start gap-2">
          {finished || done ? (
            <LuCheck aria-hidden className="mt-1 shrink-0 text-desk" />
          ) : (
            <LuLoaderCircle aria-hidden className="mt-1 shrink-0 animate-spin text-desk" />
          )}
          <div className="min-w-0 flex-1">
            <span className={finished || done ? "text-soft" : "animate-pulse font-bold"}>
              {label}
              {!finished && !done && "…"}
            </span>
            {chunks && <Passages chunks={chunks} />}
          </div>
        </li>
      ))}
    </ol>
  );

  if (!done) return <div role="status">{items}</div>;
  // Finished: fold away to one line that can be opened again.
  return (
    <details className="group text-soft">
      <summary className="flex list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden">
        <LuChevronRight aria-hidden className="shrink-0 transition-transform group-open:rotate-90" />
        {read ? `Searched and read ${read}` : "Searched your documents"}
      </summary>
      <div className="mt-2 border-l-2 border-rule pl-3">{items}</div>
    </details>
  );
}

/**
 * Text with a passage marked. If a line inside the passage is known, the passage gets a light
 * tint and the line gets the ink. Text without the passage is shown as it is.
 */
export default function Marked({ text, passage, line, style, markRef }) {
  const at = passage ? text.indexOf(passage) : -1;
  if (at < 0) return text;
  const ink = (content) => <mark ref={markRef} style={style} className="ink-full animate-sweep">{content}</mark>;
  const lineAt = line ? passage.indexOf(line) : -1;
  return (
    <>
      {text.slice(0, at)}
      {lineAt < 0 ? ink(passage) : (
        <span style={style} className="bg-[color-mix(in_srgb,var(--tone)_18%,transparent)]">
          {passage.slice(0, lineAt)}
          {ink(line)}
          {passage.slice(lineAt + line.length)}
        </span>
      )}
      {text.slice(at + passage.length)}
    </>
  );
}

import { LuFileText, LuLoaderCircle, LuUpload } from "react-icons/lu";
import FilePicker from "./FilePicker";
import { SAMPLE_NAME, SAMPLE_QUESTIONS, SAMPLE_TEXT } from "./sample";

const BUTTON = "flex min-h-12 items-center justify-center gap-2 rounded px-4 font-bold transition active:scale-[0.98]";

/** What to do next: add a first document, or ask a first question. */
export default function EmptyChat({ library, onAsk }) {
  const { documents, uploading, upload } = library;
  if (!documents) return null;

  if (documents.length === 0)
    return (
      <div className="animate-rise pt-[10dvh]">
        <h1 className="font-read text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Start with a document</h1>
        <p className="mt-3 max-w-prose text-lg text-soft">
          Upload your own notes, policy or contract. Or use our short sample lease to see how it works.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <FilePicker onFile={upload} disabled={!!uploading} className={`${BUTTON} bg-desk text-white hover:bg-desk-deep`}>
            <LuUpload aria-hidden /> Upload a file
          </FilePicker>
          <button
            disabled={!!uploading}
            onClick={() => upload(new File([SAMPLE_TEXT], SAMPLE_NAME, { type: "text/markdown" }))}
            className={`${BUTTON} border border-ink hover:bg-wash`}
          >
            {uploading ? <LuLoaderCircle aria-hidden className="animate-spin" /> : <LuFileText aria-hidden />} Use the sample lease
          </button>
        </div>
      </div>
    );

  const hasSample = documents.some((document) => document.name === SAMPLE_NAME);
  return (
    <div className="animate-rise pt-[10dvh]">
      <h1 className="font-read text-3xl font-semibold tracking-tight text-balance sm:text-4xl">What do you want to know?</h1>
      <p className="mt-3 max-w-prose text-lg text-soft">
        I’m Dex. Each answer is marked in the same colour as the line it came from. If your documents don’t say, you’ll be told.
      </p>
      {hasSample && (
        <ul className="mt-6 divide-y divide-rule border-y border-rule">
          {SAMPLE_QUESTIONS.map(({ question }) => (
            <li key={question}>
              <button onClick={() => onAsk(question)} className="min-h-12 w-full py-2 text-left font-read text-lg transition-[padding,background-color] hover:bg-wash hover:pl-3">
                {question}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

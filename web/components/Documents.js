"use client";

import { useState } from "react";
import { LuFileText, LuLoaderCircle, LuTrash2, LuUpload } from "react-icons/lu";
import FilePicker from "./FilePicker";

export default function Documents({ library, onRemove, onOpen, openId, className }) {
  const { documents, error, uploading, deleting, upload } = library;
  const [confirming, setConfirming] = useState(null); // id waiting for a second click
  const [dropping, setDropping] = useState(false);

  return (
    <aside
      className={`flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-2 pb-5 text-white transition-colors ${dropping ? "bg-desk-deep" : ""} ${className}`}
      onDragOver={(e) => { e.preventDefault(); setDropping(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropping(false); }}
      onDrop={(e) => { e.preventDefault(); setDropping(false); upload(e.dataTransfer.files[0]); }}
    >
      <h2 className="font-bold">Documents</h2>
      <FilePicker
        onFile={upload}
        disabled={!!uploading}
        className="flex min-h-11 items-center gap-2 rounded border border-white/40 px-3 py-2 transition-colors hover:border-white hover:bg-desk-deep"
      >
        {uploading ? <LuLoaderCircle aria-hidden className="animate-spin" /> : <LuUpload aria-hidden />}
        {uploading ? "Uploading…" : dropping ? "Drop to upload" : "Upload a file"}
      </FilePicker>
      <p className="-mt-2 text-sm text-white/80">.txt or .md, up to 1&nbsp;MB</p>
      {error && <p role="alert" className="animate-rise rounded bg-white px-3 py-2 text-alarm">{error}</p>}

      <ul aria-busy={documents === null} className="-mx-2 space-y-1">
        {documents === null && [0, 1, 2].map((i) => <li key={i} className="mx-2 h-11 animate-pulse rounded bg-desk-deep" />)}
        {uploading && (
          <li className="flex min-h-11 animate-pulse items-center gap-2 px-2 text-white/80">
            <LuFileText aria-hidden className="shrink-0" />
            <span className="min-w-0 truncate">{uploading}</span>
          </li>
        )}
        {documents?.map(({ id, name }) => (
          <li key={id} className={`flex animate-rise items-center rounded transition-colors ${openId === id ? "bg-white text-ink" : "hover:bg-desk-deep"} ${deleting === id ? "opacity-50" : ""}`}>
            <button onClick={() => onOpen({ document_id: id, name })} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 px-2 text-left">
              <LuFileText aria-hidden className="shrink-0" />
              <span className="min-w-0 truncate" title={name}>{name}</span>
            </button>
            <button
              onClick={() => (confirming === id ? (setConfirming(null), onRemove(id)) : setConfirming(id))}
              onBlur={() => setConfirming(null)}
              disabled={deleting === id}
              aria-label={confirming === id ? `Confirm deleting ${name}` : `Delete ${name}`}
              className={`flex h-11 min-w-11 shrink-0 items-center justify-center rounded transition-colors ${confirming === id ? "bg-alarm px-2 font-bold text-white" : "opacity-75 hover:opacity-100"}`}
            >
              {deleting === id ? <LuLoaderCircle aria-hidden className="animate-spin" /> : confirming === id ? "Delete?" : <LuTrash2 aria-hidden />}
            </button>
          </li>
        ))}
      </ul>
      {documents?.length === 0 && !uploading && !error && <p className="text-white/80">Nothing here yet.</p>}
    </aside>
  );
}

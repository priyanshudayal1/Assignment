"use client";

import { useEffect, useState } from "react";
import { LuFileText, LuLoaderCircle, LuTrash2, LuUpload } from "react-icons/lu";
import { api } from "../app/api";

export default function Documents() {
  const [documents, setDocuments] = useState(null); // null while loading
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    try {
      setDocuments(await api("/documents"));
    } catch (e) {
      setError(e.message);
      setDocuments((current) => current ?? []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function upload(event) {
    const input = event.target;
    if (!input.files[0]) return;
    const body = new FormData();
    body.append("file", input.files[0]);
    setUploading(true);
    setError("");
    try {
      await api("/documents", { method: "POST", body });
      await load();
    } catch (e) {
      setError(e.message);
    }
    input.value = ""; // so the same file can be chosen again
    setUploading(false);
  }

  async function remove(id) {
    setDeleting(id);
    setError("");
    try {
      await api(`/documents/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e.message);
    }
    setDeleting(null);
  }

  return (
    <aside className="documents">
      <h2>Your documents</h2>
      <label className="upload">
        {uploading ? <LuLoaderCircle aria-hidden className="spin" /> : <LuUpload aria-hidden />}
        <span>{uploading ? "Uploading…" : "Upload a file"}</span>
        <small>.txt or .md, up to 1 MB</small>
        <input type="file" className="visually-hidden" accept=".txt,.md" onChange={upload} disabled={uploading} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {documents === null && <p className="muted">Loading…</p>}
      {documents?.length === 0 && !error && <p className="muted">No documents yet. Upload one to start asking.</p>}
      <ul>
        {documents?.map((document) => (
          <li key={document.id}>
            <LuFileText aria-hidden />
            <span>{document.name}</span>
            <button
              className="icon ghost danger"
              onClick={() => remove(document.id)}
              disabled={deleting === document.id}
              aria-label={`Delete ${document.name}`}
              title="Delete"
            >
              {deleting === document.id ? <LuLoaderCircle aria-hidden className="spin" /> : <LuTrash2 aria-hidden />}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

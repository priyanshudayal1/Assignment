"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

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
    <section className="documents">
      <h2>Documents</h2>
      <label className="upload">
        {uploading ? "Uploading…" : "Upload a .txt or .md file (max 1 MB)"}
        <input type="file" accept=".txt,.md" onChange={upload} disabled={uploading} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {documents === null && <p>Loading…</p>}
      {documents?.length === 0 && !error && <p className="muted">No documents yet.</p>}
      <ul>
        {documents?.map((document) => (
          <li key={document.id}>
            <span>{document.name}</span>
            <button className="link" onClick={() => remove(document.id)} disabled={deleting === document.id}>
              {deleting === document.id ? "Deleting…" : "Delete"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

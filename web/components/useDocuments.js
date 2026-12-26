import { useCallback, useEffect, useState } from "react";
import { api } from "../app/api";

/** The user's documents and the actions on them, shared by the list and the empty chat. */
export function useDocuments() {
  const [documents, setDocuments] = useState(null); // null while loading
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(null); // name of the file being uploaded
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      setDocuments(await api("/documents"));
    } catch (e) {
      setError(e.message);
      setDocuments((current) => current ?? []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function upload(file) {
    if (!file || uploading) return;
    const body = new FormData();
    body.append("file", file);
    setUploading(file.name);
    setError("");
    try {
      await api("/documents", { method: "POST", body });
      await load();
    } catch (e) {
      setError(e.message);
    }
    setUploading(null);
  }

  /** True if the document was deleted. */
  async function remove(id) {
    setDeleting(id);
    setError("");
    try {
      await api(`/documents/${id}`, { method: "DELETE" });
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setDeleting(null);
    }
  }

  return { documents, error, uploading, deleting, upload, remove };
}

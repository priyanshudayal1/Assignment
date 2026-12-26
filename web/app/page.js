"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LuFiles, LuMessageSquare } from "react-icons/lu";
import Chat from "../components/Chat";
import Documents from "../components/Documents";
import Header from "../components/Header";
import LoadingDesk from "../components/LoadingDesk";
import Reader from "../components/Reader";
import { useDocuments } from "../components/useDocuments";
import { api } from "./api";

const TABS = [
  ["chat", "Chat", LuMessageSquare],
  ["documents", "Documents", LuFiles],
];

export default function Home() {
  const [email, setEmail] = useState(null);
  const [error, setError] = useState("");
  const [view, setView] = useState("chat"); // which panel a phone shows
  const [source, setSource] = useState(null); // kept while the reader closes, so it can slide out
  const [reading, setReading] = useState(false);
  const opener = useRef(null);
  const library = useDocuments();

  // request() redirects to /login if there is no session.
  useEffect(() => {
    api("/auth/me").then((user) => setEmail(user.email), (e) => setError(e.message));
  }, []);

  /** Shows a document in the reader, with source.passage marked if there is one. */
  const open = useCallback((next) => {
    opener.current = document.activeElement;
    setSource({ ...next }); // a new object, so choosing the same source marks it again
    setReading(true);
  }, []);

  const close = useCallback(() => {
    setReading(false);
    opener.current?.focus();
  }, []);

  async function remove(id) {
    if ((await library.remove(id)) && source?.document_id === id) setReading(false);
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch (e) {
      setError(e.message);
    }
  }

  if (!email) return <LoadingDesk error={error} />;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header email={email} onLogout={logout} />
      {error && <p role="alert" className="bg-white px-5 py-2 text-alarm">{error}</p>}
      <nav className="grid grid-cols-2 gap-1 px-3 pb-2 md:hidden">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id}
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className="flex h-11 items-center justify-center gap-2 rounded text-white/80 transition-colors aria-pressed:bg-desk-deep aria-pressed:font-bold aria-pressed:text-white"
          >
            <Icon aria-hidden /> {label}
          </button>
        ))}
      </nav>
      {/* Both panels stay mounted, so switching tabs keeps the conversation. */}
      <main
        className={`grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] transition-[grid-template-columns] duration-500 ease-out md:grid-cols-[15rem_minmax(0,1fr)] ${
          reading ? "lg:grid-cols-[15rem_minmax(0,1fr)_40vw]" : "lg:grid-cols-[15rem_minmax(0,1fr)_0vw]"
        }`}
      >
        <Documents
          library={library}
          onRemove={remove}
          onOpen={open}
          openId={reading ? source?.document_id : null}
          className={view === "documents" ? "" : "max-md:hidden"}
        />
        <Chat library={library} onOpen={open} openSource={reading ? source : null} className={view === "chat" ? "" : "max-md:hidden"} />
        <Reader source={source} open={reading} onClose={close} />
      </main>
    </div>
  );
}

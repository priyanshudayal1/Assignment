/** The app's outline while the session is checked, in the same places as the real panels. */
export default function LoadingDesk({ error }) {
  return (
    <main className="flex h-dvh flex-col" aria-busy={!error}>
      <p className="flex h-14 items-center px-5 text-lg font-bold text-white">DocChat</p>
      <div className="grid min-h-0 flex-1 md:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="space-y-3 px-5 pt-4 max-md:hidden">
          {[0, 1, 2].map((i) => <div key={i} className="h-11 animate-pulse rounded bg-desk-deep" />)}
        </div>
        <div className="grid place-items-center bg-white p-5 shadow-sheet max-md:mx-3 md:mr-5">
          {error ? (
            <div className="text-center">
              <p role="alert" className="text-alarm">{error}</p>
              <button onClick={() => window.location.reload()} className="mt-3 h-11 rounded bg-desk px-4 font-bold text-white">
                Try again
              </button>
            </div>
          ) : (
            <span className="sr-only" role="status">Loading…</span>
          )}
        </div>
      </div>
    </main>
  );
}

import { LuLogOut } from "react-icons/lu";

export default function Header({ email, onLogout }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 px-5 text-white">
      <span className="text-lg font-bold">DocChat</span>
      <span className="ml-auto min-w-0 truncate text-white/80">{email}</span>
      <button
        onClick={onLogout}
        className="-mr-2 flex h-11 shrink-0 items-center gap-2 rounded px-2 transition-colors hover:bg-desk-deep"
      >
        <LuLogOut aria-hidden /> Log out
      </button>
    </header>
  );
}

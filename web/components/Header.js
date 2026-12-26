import { LuLogOut } from "react-icons/lu";
import Brand from "./Brand";

export default function Header({ email, onLogout }) {
  return (
    <header>
      <Brand />
      <span className="email">{email}</span>
      <button className="ghost" onClick={onLogout}>
        <LuLogOut aria-hidden /> Log out
      </button>
    </header>
  );
}

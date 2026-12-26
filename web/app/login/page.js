import LoginForm from "../../components/LoginForm";
import LoginIntro from "../../components/LoginIntro";

export default function Login() {
  return (
    <main className="login">
      <LoginIntro />
      <LoginForm />
    </main>
  );
}

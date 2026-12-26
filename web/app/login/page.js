import LoginDemo from "../../components/LoginDemo";
import LoginForm from "../../components/LoginForm";

export default function Login() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl gap-x-16 gap-y-12 px-5 pt-8 text-white sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-14">
      <div className="lg:pb-14">
        <p className="text-lg font-bold">DocChat</p>
        <h1 className="mt-8 font-read text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:mt-14 xl:text-6xl">
          Ask your documents. See where it says so.
        </h1>
        <LoginForm />
      </div>
      <LoginDemo />
    </main>
  );
}

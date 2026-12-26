import { LuFileText } from "react-icons/lu";
import Brand from "./Brand";

/** Shows what the product does with a worked example. */
export default function LoginIntro() {
  return (
    <section className="intro">
      <Brand />
      <h1>Answers from your own files, with the line that proves it.</h1>
      <figure aria-label="Example answer">
        <p className="question">How long do I have to ask for a refund?</p>
        <p className="answer">
          Refunds are allowed within 30 days of <span className="nowrap">purchase. <span className="cite">1</span></span>
        </p>
        <figcaption>
          <LuFileText aria-hidden /> policy.md
        </figcaption>
        <blockquote>
          <mark>Refunds are allowed within 30 days of purchase.</mark> Keep your receipt.
        </blockquote>
      </figure>
    </section>
  );
}

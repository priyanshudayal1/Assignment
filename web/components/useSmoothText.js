import { useEffect, useState } from "react";

/** The model sends text in large chunks; this types them out so the answer is seen arriving. */
export function useSmoothText(text) {
  const [length, setLength] = useState(0);

  useEffect(() => {
    if (length >= text.length) return;
    const frame = requestAnimationFrame(() => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // A share of what is left, so a long backlog never lags far behind.
      setLength(still ? text.length : length + Math.max(2, Math.ceil((text.length - length) / 30)));
    });
    return () => cancelAnimationFrame(frame);
  }, [text, length]);

  return text.slice(0, length);
}

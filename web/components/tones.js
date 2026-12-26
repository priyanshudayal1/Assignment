/** One highlighter colour per source number. The number is always shown too, never colour alone. */
const TONES = ["#ffe14d", "#ffa8cc", "#9fe6a0", "#93d5ff", "#ffc078"];

export const tone = (number) => ({ "--tone": TONES[(number - 1) % TONES.length] });

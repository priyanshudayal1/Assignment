/**
 * Splits an answer at its citations, so the sentence a citation backs can be marked:
 * "Hi. Rent is due [1][2]." gives { before: "Hi. ", claim: "Rent is due", gap: " ", numbers: [1, 2] }
 * and then the text left over, { before: ".", claim: "", gap: "", numbers: [] }.
 */
export function splitClaims(answer) {
  const parts = answer.split(/((?:\[[\d,\s]+\]\s*)*\[[\d,\s]+\])/);
  const claims = [];
  for (let i = 0; i < parts.length; i += 2) {
    const text = parts[i];
    if (i + 1 === parts.length) {
      if (text) claims.push({ before: text, claim: "", gap: "", numbers: [] });
      break;
    }
    const body = text.trimEnd();
    // The claim starts after the last sentence end; its own final full stop does not count.
    const last = [...body.slice(0, -1).matchAll(/[.!?]\s+|\n+/g)].pop();
    const start = last ? last.index + last[0].length : body.match(/^[\s.,;:!?]*/)[0].length;
    claims.push({
      before: text.slice(0, start),
      claim: body.slice(start),
      gap: text.slice(Math.max(start, body.length)),
      numbers: [...new Set(parts[i + 1].match(/\d+/g)?.map(Number))],
    });
  }
  return claims;
}

const words = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu));

/**
 * The sentence of a passage that best matches what the answer says about it, or null.
 * ponytail: counts shared words, longer ones for more; ask the model for quotes if this misleads.
 */
export function bestLine(passage, claim) {
  const wanted = words(claim);
  let best = null;
  let bestScore = 0;
  for (const [match] of passage.matchAll(/[^\n]+?(?:[.!?](?=\s|$)|(?=\n|$))/g)) {
    const line = match.trim();
    const own = words(line);
    let shared = 0;
    for (const word of own) if (wanted.has(word)) shared += /\d/.test(word) ? 4 : Math.max(0, word.length - 2);
    const score = shared / Math.sqrt(own.size || 1); // so a long sentence does not win by length
    if (score > bestScore) [best, bestScore] = [line, score];
  }
  return best;
}

/** The line of a source's passage that backs the sentences citing it. */
export const citedLine = (answer, { number, passage }) =>
  bestLine(
    passage,
    splitClaims(answer).filter((c) => c.numbers.includes(number)).map((c) => c.claim).join(" "),
  );

import assert from "node:assert/strict";
import { bestLine, citedLine, splitClaims } from "./claims.js";
import { SAMPLE_QUESTIONS, SAMPLE_TEXT } from "./sample.js";

assert.deepEqual(splitClaims("Hi. Rent is due [1][2]."), [
  { before: "Hi. ", claim: "Rent is due", gap: " ", numbers: [1, 2] },
  { before: ".", claim: "", gap: "", numbers: [] },
]);
// the citation can follow the full stop, and the next claim starts after it
assert.deepEqual(splitClaims("Yes. [1] No pets. [2, 3]").map((c) => [c.claim, c.numbers]), [["Yes.", [1]], ["No pets.", [2, 3]]]);
assert.deepEqual(splitClaims("A is so [1]. B is so [2].").map((c) => c.claim), ["A is so", "B is so", ""]);
assert.deepEqual(splitClaims("no citation"), [{ before: "no citation", claim: "", gap: "", numbers: [] }]);
assert.deepEqual(splitClaims(""), []);
// no text is ever lost
for (const text of ["[1]", "a\n\nb [1] [2] c", " . [3]", "x [ ] y"])
  assert.equal(splitClaims(text).map((c) => c.before + c.claim + c.gap).join(""), text.replace(/(?:\[[\d,\s]+\]\s*)*\[[\d,\s]+\]/g, ""));

// the marked line is the one that backs the claim
for (const { answer, quote } of SAMPLE_QUESTIONS)
  if (quote) assert.equal(bestLine(SAMPLE_TEXT, answer), quote);
assert.equal(bestLine("Costs 1.5 percent. Due monthly.", "It costs 1.5 percent"), "Costs 1.5 percent.");
assert.equal(bestLine("Alpha beta.", "nothing shared"), null);
assert.equal(citedLine("Rent is due monthly [2]. Cats are fine [1].", { number: 1, passage: "Rent is monthly.\nCats are allowed." }), "Cats are allowed.");
assert.equal(citedLine("no citation", { number: 1, passage: "Rent." }), null);
console.log("ok");

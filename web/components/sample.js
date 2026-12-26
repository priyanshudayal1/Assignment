/** A short document for trying the app. The questions are used by the login demo and the empty chat. */
export const SAMPLE_NAME = "sample-lease.md";

export const SAMPLE_TEXT = `Lease for Flat 4, 18 Harbour Street

Rent is 1,150 a month, due on the first. A payment more than five days late adds a charge of 40.

The deposit is 1,150. It is returned within 21 days of moving out, less the cost of any damage.

One cat or small dog is allowed with written permission. Reptiles are not allowed.

The landlord repairs heating, plumbing and wiring within 3 days of being told. The tenant replaces light bulbs and batteries.

Either side can end this lease with 60 days’ notice in writing.
`;

export const SAMPLE_QUESTIONS = [
  {
    question: "When do I get my deposit back?",
    answer: "Within 21 days of moving out, less the cost of any damage.",
    quote: "It is returned within 21 days of moving out, less the cost of any damage.",
  },
  {
    question: "Can I keep a cat?",
    answer: "Yes, one cat, if you have written permission.",
    quote: "One cat or small dog is allowed with written permission.",
  },
  {
    question: "Who fixes the heating?",
    answer: "The landlord, within 3 days of being told.",
    quote: "The landlord repairs heating, plumbing and wiring within 3 days of being told.",
  },
  { question: "Can I sublet the flat?", answer: "I couldn’t find that in your documents.", quote: null },
];

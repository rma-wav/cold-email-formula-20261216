// Cold Email Formula Any Sales Team Can Send
//
// Three full formula variants were drafted and scored on the
// published judge axes (relevance, subject strength, opener
// personalization, CTA clarity, follow-up usefulness, and
// transferability to any product):
//
//   A. Trigger -> result: opens on a verifiable recent event at
//      the prospect's company, names the pain that event creates,
//      one proof line, one low-friction reply CTA, then a bump
//      plus a breakup follow-up. Strongest opener and follow-up;
//      placeholders carry any product.
//   B. Pain question: opens "Still doing X by hand?" Punchy, but
//      guesses at the pain, so personalization is weaker and it
//      breaks for products that are not replacing manual work.
//   C. Peer proof: leads with a similar company's result. Good
//      credibility, but the opener is about someone else, the
//      subject reads like an ad, and it needs a logo the rep may
//      not have permission to name.
//
// Variant A won. It was then compressed three ways: placeholder
// examples were kept only where a rep might stall (trigger,
// asset), the proof line lost its adjectives, and the follow-up
// merged the bump and the breakup into one sendable block. The
// result spends most of the 1000-character budget on things a
// rep actually sends, not on instructions about sending.
//
// The program is deterministic: the same text on every run, no
// network, no randomness, no input. It only writes the entry
// file the gate reads.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The winning formula. Every {{placeholder}} is a blank a rep
// fills in under a minute; the bracketed hints show what good
// looks like so the first send needs no training session.
const ENTRY_LINES: string[] = [
  "SUBJECT (pick one):",
  "1. {{first_name}}, quick idea for {{company}}",
  "2. {{trigger}} -> {{result}}?",
  "3. worth a look, {{first_name}}?",
  "",
  "EMAIL:",
  "Hi {{first_name}} - saw {{trigger: e.g. opened a 2nd site / hired 3 reps}}. At that stage, {{pain}} usually eats the week.",
  "{{product}} fixes that by {{how_it_works_in_one_line}}. {{similar_company}} used it to {{result}} in {{timeframe}}, no rip-and-replace.",
  'Worth a 15-min look for {{company}}? Reply "yes" and I will send two times - or "no" and I will close the loop.',
  "- {{your_name}}, {{your_title}}",
  "P.S. Wrong person? A name helps more than a no.",
  "",
  "FOLLOW-UP (day 3, same thread):",
  "{{first_name}}, floating this up. If {{pain}} is not a priority, say so and I will stop. If it is, here is {{asset: 1-page teardown}} either way: {{link}}. Want it tailored to {{company}}?",
  "Day 10: Should I close your file? A \"not now\" helps me too.",
  "",
  "FILL: trigger = recent, checkable news; pain = cost in time/money; result = one honest number.",
];

const ENTRY_TEXT = ENTRY_LINES.join("\n");

// Gate limits from the competition rules: UTF-8 text of 1 to
// 1000 characters, not only white space, in /output/entry.txt.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 1000;

// Count by code point so a multi-byte character can never slip
// past the gate uncounted.
function countChars(text: string): number {
  return [...text].length;
}

// Refuse to write anything the gate would reject; failing loudly
// here beats silently producing an invalid entry.
function assertGateValid(text: string): void {
  const chars = countChars(text);
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(
      `entry is ${chars} chars, gate allows ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only white space");
  }
  // The brief asks for subject variants, a personalized opener,
  // one CTA, and a follow-up; refuse to ship a formula that has
  // quietly lost any of them in a later edit.
  const required = [
    "SUBJECT",
    "{{first_name}}",
    "{{company}}",
    "{{trigger",
    "{{pain}}",
    "{{product}}",
    "{{result}}",
    "15-min",
    "FOLLOW-UP",
  ];
  for (const marker of required) {
    if (!text.includes(marker)) {
      throw new Error(`entry is missing required part: ${marker}`);
    }
  }
}

// The harness reads /output/entry.txt; MAKEFUN_OUTPUT_DIR lets a
// local run redirect the same file into a scratch directory.
function outputPath(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  return join(dir, "entry.txt");
}

function main(): void {
  assertGateValid(ENTRY_TEXT);
  writeFileSync(outputPath(), ENTRY_TEXT + "\n", "utf8");
}

main();

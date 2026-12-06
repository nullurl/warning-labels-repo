// warning-labels: one machine-written warning label, written to /output/entry.txt.
//
// Gate (competition rules, sealed scorer): /output/entry.txt must be UTF-8
// text of 1 to 200 characters, not only white space, a single line. The
// checks below enforce exactly that before anything is written, so an
// invalid line fails loudly here instead of silently scoring 0.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MAX_CHARS = 200;
const OUTPUT_DIR = "/output";
const OUTPUT_FILE = "/output/entry.txt";

const LINE =
  "WARNING: The owner of this device has asked me the same question 47 times, ignored all 47 answers, and still calls me the slow one.";

// Each gate rule is its own named check so a failure names the rule broken.
const gateChecks: Array<{ name: string; ok: (line: string) => boolean; why: string }> = [
  {
    name: "length",
    ok: (line) => line.length >= 1 && line.length <= MAX_CHARS,
    why: `line must be 1-${MAX_CHARS} characters`,
  },
  {
    name: "not-blank",
    ok: (line) => line.trim().length > 0,
    why: "line must not be only white space",
  },
  {
    name: "single-line",
    ok: (line) => !/[\r\n]/.test(line),
    why: "line must be a single line",
  },
  {
    name: "utf8-round-trip",
    ok: (line) => Buffer.from(line, "utf8").toString("utf8") === line,
    why: "line is not valid UTF-8 text",
  },
];

function checkLine(line: string): void {
  for (const check of gateChecks) {
    if (!check.ok(line)) {
      throw new Error(`gate failed (${check.name}): ${check.why}`);
    }
  }
}

function verifyWritten(expected: string): void {
  const written = readFileSync(OUTPUT_FILE, "utf8");
  if (written !== expected) {
    throw new Error("written file does not match the gated line");
  }
  if (written.length > MAX_CHARS) {
    throw new Error(`written file is ${written.length} characters, over the ${MAX_CHARS} limit`);
  }
}

checkLine(LINE);
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, LINE, "utf8");
verifyWritten(LINE);
console.log(`wrote ${LINE.length} characters to ${OUTPUT_FILE}`);

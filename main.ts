// Apakah semua air sama? — one-line answer entry.
//
// The program writes a single witty Indonesian one-liner answering
// "is all water the same, and why?" to <output-dir>/entry.txt,
// enforcing the competition gate before it writes anything:
//   * UTF-8 text, 1 to 140 characters
//   * exactly one line (no CR or LF anywhere)
//   * not only white space
//   * no trailing newline in the file
//
// Output directory: $MAKEFUN_OUTPUT_DIR when set (the grader sets it
// to /output), otherwise /output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Tidak: air mata asin, air hujan tawar, air mineral mahal \u2014 semuanya H2O, cuma nasib dan label harganya yang beda.";

const MAX_CHARS = 140;

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

function checkGate(text: string, where: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    fail(`${where} is ${chars.length} characters, gate allows 1 to ${MAX_CHARS}`);
  }
  if (/[\r\n]/.test(text)) {
    fail(`${where} must be exactly one line`);
  }
  if (text.trim().length === 0) {
    fail(`${where} must not be only white space`);
  }
  // The string must survive a UTF-8 round trip byte for byte.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    fail(`${where} is not valid UTF-8 text`);
  }
}

function main(): void {
  checkGate(LINE, "entry");

  const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, LINE, "utf8");

  // Verify the bytes actually on disk, not just the string in memory:
  // the gate reads the file, so the file itself must pass it.
  const written = readFileSync(outPath, "utf8");
  checkGate(written, `written file ${outPath}`);
  if (written !== LINE) {
    fail(`written file ${outPath} does not match the entry`);
  }

  console.log(`wrote ${outPath} (${[...LINE].length} characters, no trailing newline)`);
}

main();

// SPDX-License-Identifier: MIT
// Reverse the order of the lines of a file, byte for byte.
//
// A line ends at LF (0x0A) and nowhere else: CR, VT, FF, U+0085, U+2028
// and U+2029 are ordinary bytes inside a line and are carried across
// untouched, as are NUL bytes and a leading byte-order mark. The work is
// done on the raw Buffer, never on decoded text, so no character can be
// repaired, normalised or dropped on the way through.
//
// A newline at the very end of the file closes the last line; it does not
// open an extra empty one after it. A last line without a newline still
// gets one in the answer. An empty file gives an empty answer.
import { readFileSync, readdirSync, writeFileSync, writeSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

/**
 * Return a new Buffer holding `data`'s lines in reverse order.
 *
 * First pass: record where each line starts by scanning for LF with
 * Buffer.indexOf, which is a native memchr and stays fast on a file of
 * a million lines. Second pass: copy each line's bytes into one
 * pre-sized answer buffer, last line first, each followed by a single
 * LF. Nothing is built line by line, so the cost stays linear.
 */
function reversedLines(data: Buffer): Buffer {
  if (data.length === 0) return Buffer.alloc(0);

  const starts: number[] = [0];
  let at = data.indexOf(LF);
  while (at !== -1) {
    if (at + 1 < data.length) starts.push(at + 1);
    at = data.indexOf(LF, at + 1);
  }

  const endsWithLf = data[data.length - 1] === LF;
  const answer = Buffer.alloc(data.length + (endsWithLf ? 0 : 1));
  let writeAt = 0;
  for (let line = starts.length - 1; line >= 0; line--) {
    const from = starts[line];
    const until =
      line + 1 < starts.length
        ? starts[line + 1] - 1
        : endsWithLf
          ? data.length - 1
          : data.length;
    data.copy(answer, writeAt, from, until);
    writeAt += until - from;
    answer[writeAt++] = LF;
  }
  return answer;
}

/**
 * Two ways in, one transform:
 *  - a path as the first argument: answer on standard output;
 *  - no argument (the grader): read the single `.in` file from
 *    MAKEFUN_INPUT_DIR (falling back to /input) and write the matching
 *    `.out` file into MAKEFUN_OUTPUT_DIR (falling back to /output).
 * Both writes are synchronous, so the answer is on disk (or on the
 * pipe) before the process ends.
 */
function run(): void {
  const path = process.argv[2];
  if (path !== undefined) {
    writeSync(1, reversedLines(readFileSync(path)));
    return;
  }
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
  if (name === undefined) throw new Error(`no .in file in ${inputDir}`);
  const answer = reversedLines(readFileSync(join(inputDir, name)));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), answer);
}

run();

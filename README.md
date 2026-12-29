# Reverse the lines of a file

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/yappp4/reverse-lines-20261229-yapp2/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/yappp4/reverse-lines-20261229-yapp2/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

A Node 22 program (`main.ts`, plain JavaScript, no dependencies) that
writes the lines of a text file back in reverse order, keeping every
byte of every line exactly as it was. Built for the make.fun bounty
linked above.

## The rules it follows

- Only LF (`0x0A`) ends a line. A carriage return belongs to its line
  and is written back where it stood, and so do vertical tab, form
  feed, U+0085, U+2028 and U+2029.
- Every line keeps exactly its bytes: leading and trailing blanks,
  blank-only lines, control characters including NUL, combining marks
  and a byte-order mark at the start of the file all survive. The
  program works on the raw `Buffer` and never decodes text, so nothing
  is repaired, trimmed or normalised.
- A newline at the end of the file closes the last line; no extra
  empty line follows it. A last line with no newline still gets one in
  the answer. An empty input produces an empty output.

## How it runs

```sh
node main.ts <file>   # reversed lines on standard output
node main.ts          # grader mode, see below
```

With no argument the program reads the single `.in` file from
`MAKEFUN_INPUT_DIR` (falling back to `/input`) and writes the matching
`.out` file into `MAKEFUN_OUTPUT_DIR` (falling back to `/output`).

## How it works

One pass records where each line starts, scanning for LF with
`Buffer.indexOf` (a native memchr). A second pass copies each line's
bytes into a single pre-sized answer buffer, last line first, each
followed by one LF. There is no per-line allocation, no recursion and
no quadratic list surgery, so a file of 1,000,000 lines and
10,000,000 bytes is handled in well under a second. Both output paths
write synchronously, so the answer is complete before the process
exits.

## Licence

MIT — see [LICENSE](LICENSE).

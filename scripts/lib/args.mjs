// Flags and exit codes shared by every script in scripts/ (DL-11).
//
// Exit codes, the same everywhere:
//   0  the check passed
//   1  the check ran and failed
//   2  the script was called wrongly: an unknown flag, a bad value, or no build to measure
//   3  the script could not measure: a browser would not start, a page would not load
import { parseArgs } from 'node:util';

export const EXIT_FAIL = 1;
export const EXIT_USAGE = 2;
export const EXIT_UNMEASURED = 3;

/**
 * Read this script's flags. An unknown flag or a flag without its value ends the script with
 * exit 2 and the usage text.
 * @param {import('node:util').ParseArgsConfig['options']} options   as for `util.parseArgs`
 * @param {{ usage: string, positionals?: boolean }} about
 * @returns {{ values: Record<string, any>, positionals: string[] }}
 */
export function readFlags(options, { usage, positionals = false }) {
  try {
    const parsed = parseArgs({
      args: process.argv.slice(2),
      options,
      strict: true,
      allowPositionals: positionals,
    });
    return { values: parsed.values, positionals: parsed.positionals };
  } catch (error) {
    usageError(/** @type {Error} */ (error).message, usage);
  }
}

/** End the script with exit 2. @returns {never} */
export function usageError(message, usage) {
  console.error(message);
  if (usage) console.error(`\n${usage}`);
  process.exit(EXIT_USAGE);
}

/**
 * End the script with exit 3: nothing was measured, so this is not a failed check.
 * `cause` is the first error met, which is the one worth reading.
 * @returns {never}
 */
export function unmeasured(message, cause) {
  console.error(`COULD NOT MEASURE: ${message}`);
  if (cause) console.error(`cause: ${cause instanceof Error ? cause.message : String(cause)}`);
  process.exit(EXIT_UNMEASURED);
}

/** A flag holding a comma-separated list, such as `--width 320,360`. Empty when not given. */
export function listFlag(value) {
  const all = Array.isArray(value) ? value : value === undefined ? [] : [value];
  return all.flatMap((item) => String(item).split(',')).map((item) => item.trim()).filter(Boolean);
}

/** A whole-number flag at or above `min`, or `fallback` when not given. Exit 2 otherwise. */
export function intFlag(value, name, { fallback, min = 0, usage }) {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min) usageError(`--${name} takes a whole number, ${min} or more`, usage);
  return n;
}

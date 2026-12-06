/**
 * Guards against superlinear pipeline cost, which issues #20, #21, and #80
 * removed.
 *
 * Each case is timed on two inputs, the second sixteen times longer. Linear
 * code takes about sixteen times as long, quadratic code about 256 times; the
 * threshold sits far from both. The margin is wide on purpose: a linear case
 * jumps by up to 1.4 at the sizes where its allocations outgrow a heap
 * generation, so that an input eight times longer took up to 30 times as
 * long. The small input is first doubled from 512 characters until one run
 * takes at least `MIN_SMALL_MS`, well above the resolution of the timer,
 * which keeps the test short on any machine.
 *
 * Each run is timed by the processor time of the process, not by the clock:
 * on a busy machine, the clock counts the time other processes take, which
 * falls more on long runs than on short ones. Noise still remains (a
 * collection or a recompilation during the long input's runs): a ratio over
 * the threshold is measured again, up to three times, and the lowest one is
 * kept. Noise does not repeat three times in a row; a superlinear cost does,
 * as the control test below shows with a deliberately quadratic rule.
 *
 * `npm run bench -- --scaling` measures the same cases at larger sizes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { LogicalRun, RuleResult, RuntimeRule } from "../../src/model.ts";
import {
  applyMany,
  manyChanges,
  runCase,
  SCALING_CASES,
} from "../support/scaling.ts";

const FACTOR = 16;
const MAX_RATIO = 64;
const ATTEMPTS = 3;
const MIN_SMALL_MS = 2;
const MAX_SMALL_SIZE = 65_536;

/** Processor time of one run, in milliseconds. */
function time(run: () => unknown): number {
  const start = process.cpuUsage();
  run();
  const { user, system } = process.cpuUsage(start);
  return (user + system) / 1000;
}

/**
 * The lowest processor time of three runs, in milliseconds, after two more
 * that let the engine optimize the code.
 */
function fastest(run: () => unknown): number {
  run();
  run();
  let best = Infinity;
  for (let index = 0; index < 3; index++) best = Math.min(best, time(run));
  return Math.max(best, 0.05);
}

/**
 * The ratio of the time of an input `FACTOR` times longer to the time of the
 * smallest input that takes `minSmallMs`. A ratio over `MAX_RATIO` is
 * measured again, up to `ATTEMPTS` times, and the lowest one is kept.
 */
function growth<T>(
  make: (size: number) => T,
  run: (input: T) => unknown,
  minSmallMs = MIN_SMALL_MS,
): { readonly ratio: number; readonly size: number } {
  let size = 512;
  while (size < MAX_SMALL_SIZE) {
    const input = make(size);
    run(input);
    if (time(() => run(input)) >= minSmallMs) break;
    size *= 2;
  }
  const small = make(size);
  const large = make(size * FACTOR);
  let ratio = Infinity;
  for (let attempt = 0; attempt < ATTEMPTS && ratio >= MAX_RATIO; attempt++) {
    ratio = Math.min(
      ratio,
      fastest(() => run(large)) / fastest(() => run(small)),
    );
  }
  return { ratio, size };
}

function assertLinear(
  label: string,
  { ratio, size }: { readonly ratio: number; readonly size: number },
): void {
  assert.ok(
    ratio < MAX_RATIO,
    `${label}: ${size * FACTOR} characters took ${ratio.toFixed(1)}× ` +
      `the time of ${size}`,
  );
}

for (const scalingCase of SCALING_CASES) {
  for (const mode of scalingCase.modes) {
    test(`pipeline cost grows linearly: ${scalingCase.name}, ${mode}`, () => {
      assertLinear(
        `${scalingCase.name}, ${mode}`,
        growth(scalingCase.make, (input) => runCase(scalingCase, mode, input)),
      );
    });
  }
}

test("applyTextChanges cost grows linearly with the number of changes", () => {
  assertLinear(
    "applyTextChanges, a change every 6 characters",
    growth(manyChanges, applyMany),
  );
});

/** An external rule that reads the rest of the text from every character. */
const quadraticRule: RuntimeRule = {
  id: "x-test.quadratic",
  phase: "cleanup",
  locales: ["fr-FR"],
  defaultMode: "lint",
  apply(run: LogicalRun): RuleResult {
    let count = 0;
    for (let start = 0; start < run.text.length; start++) {
      for (let index = start; index < run.text.length; index++) {
        if (run.text.charCodeAt(index) === 0x2c) count++;
      }
    }
    return { diagnostics: count < 0 ? [] : [] };
  },
};

test("the growth measure detects a quadratic rule", () => {
  // Every attempt measures the quadratic cost, and the lowest ratio is kept,
  // as for the cases above. A small input of half a millisecond keeps the
  // large one, 256 times as long, short.
  const { ratio, size } = growth(
    (size) => "a, b ".repeat(size / 5),
    (input) =>
      runCase(
        {
          name: "quadratic control",
          make: () => input,
          rules: [quadraticRule],
          modes: ["lint"],
        },
        "lint",
        input,
      ),
    0.5,
  );
  assert.ok(
    ratio >= MAX_RATIO,
    `a quadratic rule took only ${ratio.toFixed(1)}× the time of ${size} ` +
      `characters on ${size * FACTOR}`,
  );
});

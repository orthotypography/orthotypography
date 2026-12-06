/**
 * Measures pipeline time on repeated corpus text.
 *
 * Usage: `npm run bench [-- --quick | --full | --scaling]`. The default sizes
 * are 25,000 and 125,000 characters; `--quick` keeps the smallest size and
 * `--full` adds 500,000 characters. Each size runs as one segment and as nodes
 * of about 120 characters, in lint and fix modes.
 *
 * `--scaling` instead measures growth on the inputs of
 * `tests/support/scaling.ts`, which stress the pipeline, the rules, the change
 * ledger, and `applyTextChanges`: sizes of 31,250, 62,500, and 125,000
 * characters, and the growth factor per doubling of the size. A factor close
 * to 2 is linear; a factor close to 4 is quadratic. A size that takes more
 * than 20 seconds ends its row. `npm run test:performance` checks the same
 * cases automatically (`tests/performance/scaling_test.ts`); this measure
 * shows where a cost grows, at larger sizes.
 */
import {
  IMPRIMERIE_NATIONALE_RULES,
  runPipeline,
  runTextNodePipeline,
} from "../src/mod.ts";
import type { RuleMode } from "../src/model.ts";
import {
  applyMany,
  manyChanges,
  runCase,
  SCALING_CASES,
  textOfSize,
} from "../tests/support/scaling.ts";

const sizes = process.argv.slice(2).includes("--quick")
  ? [25_000]
  : process.argv.slice(2).includes("--full")
  ? [25_000, 125_000, 500_000]
  : [25_000, 125_000];

function nodesOf(text: string): { id: string; value: string }[] {
  const nodes: { id: string; value: string }[] = [];
  let start = 0;
  while (start < text.length) {
    const next = text.indexOf(" ", start + 120);
    const end = next === -1 ? text.length : next + 1;
    nodes.push({ id: `n${nodes.length}`, value: text.slice(start, end) });
    start = end;
  }
  return nodes;
}

function measure(run: () => void): number {
  const samples: number[] = [];
  const started = performance.now();
  do {
    const start = performance.now();
    run();
    samples.push(performance.now() - start);
  } while (samples.length < 3 && performance.now() - started < 5_000);
  samples.sort((left, right) => left - right);
  return samples[Math.floor(samples.length / 2)];
}

const modes: readonly RuleMode[] = ["lint", "fix"];

if (process.argv.slice(2).includes("--scaling")) {
  const scalingSizes = [31_250, 62_500, 125_000];
  console.log(
    `| Input | Mode | ${
      scalingSizes.map((size) => `${size}`).join(" | ")
    } | Growth per doubling |`,
  );
  console.log(
    `| --- | --- | ${scalingSizes.map(() => "---:").join(" | ")} | ---: |`,
  );
  for (const scalingCase of SCALING_CASES) {
    for (const mode of scalingCase.modes) {
      const times: number[] = [];
      for (const size of scalingSizes) {
        const input = scalingCase.make(size);
        times.push(measure(() => runCase(scalingCase, mode, input)));
        if (times[times.length - 1] > 20_000) break;
      }
      const cells = scalingSizes.map((_, index) =>
        times[index] === undefined ? "—" : `${times[index].toFixed(0)} ms`
      );
      const growth = times.length === scalingSizes.length
        ? Math.sqrt(times[2] / Math.max(times[0], 1)).toFixed(1)
        : "—";
      console.log(
        `| ${scalingCase.name} | ${mode} | ${cells.join(" | ")} | ${growth} |`,
      );
    }
  }
  // Applying many changes to one segment (issue #80).
  const applyTimes = scalingSizes.map((size) => {
    const input = manyChanges(size);
    return measure(() => applyMany(input));
  });
  console.log(
    `| applyTextChanges, a change every 6 characters | fix | ${
      applyTimes.map((time) => `${time.toFixed(1)} ms`).join(" | ")
    } | ${
      Math.sqrt(applyTimes[2] / Math.max(applyTimes[0], 0.01)).toFixed(1)
    } |`,
  );
  process.exit(0);
}

console.log("| Input | Characters | Mode | Median time |");
console.log("| --- | ---: | --- | ---: |");
for (const size of sizes) {
  const text = textOfSize(size);
  const nodes = nodesOf(text);
  for (const mode of modes) {
    const single = measure(() =>
      runPipeline(text, IMPRIMERIE_NATIONALE_RULES, { locale: "fr-FR", mode })
    );
    console.log(
      `| one segment | ${text.length} | ${mode} | ${single.toFixed(0)} ms |`,
    );
    const segmented = measure(() =>
      runTextNodePipeline(nodes, IMPRIMERIE_NATIONALE_RULES, {
        locale: "fr-FR",
        mode,
      })
    );
    console.log(
      `| ${nodes.length} nodes | ${text.length} | ${mode} | ${
        segmented.toFixed(0)
      } ms |`,
    );
  }
}

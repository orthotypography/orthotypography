/**
 * The inputs that stress the cost of the pipeline, shared by the growth test
 * (`tests/scaling_test.ts`) and `npm run bench -- --scaling`. Each makes an
 * input of about `size` characters that stresses one cost: the logical run
 * across many nodes, dense matches of one rule, protected nodes, the change
 * ledger, or the application of many changes.
 */
import { readFileSync } from "node:fs";
import {
  applyTextChanges,
  DIGIT_GROUPING_RULE,
  ELLIPSIS_GLYPH_RULE,
  ELLIPSIS_INITIAL_SPACE_AFTER_RULE,
  IMPRIMERIE_NATIONALE_RULES,
  runPipeline,
} from "../../src/mod.ts";
import type {
  LogicalRun,
  RuleMode,
  RuleResult,
  RuntimeRule,
  TextChange,
  TextSegment,
} from "../../src/model.ts";

const corpusDirectory = new URL("../fixtures/corpus/", import.meta.url);

/** The corpus files, joined. */
export const CORPUS: string = ["prose.txt", "technique.txt", "nombres.txt"]
  .map((file) => readFileSync(new URL(file, corpusDirectory), "utf8"))
  .join("\n");

/** The corpus repeated to about `size` characters, cut after a space. */
export function textOfSize(size: number): string {
  let text = "";
  while (text.length < size) text += CORPUS;
  const cut = text.lastIndexOf(" ", size);
  return text.slice(0, cut > 0 ? cut : size);
}

/** Text in one segment, or segments. */
export type ScalingInput = string | readonly TextSegment[];

/** Every executable rule: the preset and its opt-in rules. */
export const ALL_EXECUTABLE_RULES: readonly RuntimeRule[] = [
  ...IMPRIMERIE_NATIONALE_RULES,
  ELLIPSIS_GLYPH_RULE,
  ELLIPSIS_INITIAL_SPACE_AFTER_RULE,
  DIGIT_GROUPING_RULE,
];

/** External rule replacing every occurrence of one character. */
function replaceEach(id: string, from: string, to: string): RuntimeRule {
  return {
    id,
    phase: "cleanup",
    locales: ["fr-FR"],
    defaultMode: "fix",
    apply(run: LogicalRun): RuleResult {
      const diagnostics = [];
      for (let index = 0; index < run.text.length; index++) {
        if (run.text[index] !== from) continue;
        const edit = { start: index, end: index + 1, replacement: to };
        diagnostics.push({ ...edit, message: id, edits: [edit] });
      }
      return { diagnostics };
    },
  };
}

/**
 * Ledger stress: the first rule rewrites every character, so that its edits
 * coalesce into one changed piece; the second edits every character of that
 * piece again.
 */
const LEDGER_RULES: readonly RuntimeRule[] = [
  replaceEach("x-bench.rewrite", "a", "b"),
  replaceEach("x-bench.refine", "b", "c"),
];

/** One measured case: an input maker, the rules, and the modes. */
export interface ScalingCase {
  readonly name: string;
  readonly make: (size: number) => ScalingInput;
  readonly rules: readonly RuntimeRule[];
  readonly modes: readonly RuleMode[];
}

const BOTH_MODES: readonly RuleMode[] = ["lint", "fix"];

function withAllRules(
  name: string,
  make: (size: number) => ScalingInput,
): ScalingCase {
  return { name, make, rules: ALL_EXECUTABLE_RULES, modes: BOTH_MODES };
}

/** The pipeline cases. */
export const SCALING_CASES: readonly ScalingCase[] = [
  withAllRules("corpus, one segment", (size) => textOfSize(size)),
  withAllRules("corpus, four-word nodes", (size) => {
    const words = textOfSize(size).split(/(?<= )/u);
    const nodes: TextSegment[] = [];
    for (let index = 0; index < words.length; index += 4) {
      nodes.push({ value: words.slice(index, index + 4).join("") });
    }
    return nodes;
  }),
  withAllRules(
    "corpus, one-character nodes",
    (size) => [...textOfSize(size)].map((value) => ({ value })),
  ),
  withAllRules("commas in one token", (size) => "a,".repeat(size / 2)),
  withAllRules(
    "spaced high punctuation",
    (size) => "a ; b : c ! d ? ".repeat(size / 16),
  ),
  withAllRules(
    "dense numbers",
    (size) => "10 % 12:30 1.2.3 25 € 3 km 4,5 ".repeat(size / 32),
  ),
  withAllRules(
    "dense suspension points",
    (size) => "Oui... etc... [...] …non ".repeat(size / 25),
  ),
  withAllRules(
    "suspension points in one token",
    (size) => "a...b…".repeat(size / 6),
  ),
  withAllRules(
    "suspension point nodes",
    (size) =>
      Array.from({ length: Math.floor(size / 11) * 5 }, (_, index) => ({
        value: ["Oui", "...", " ", "…", "non "][index % 5],
      })),
  ),
  withAllRules(
    "spacing nodes around marks",
    (size) =>
      Array.from({ length: Math.floor(size / 7) * 4 }, (_, index) => ({
        value: ["mot", " ", "  ", ";"][index % 4],
      })),
  ),
  withAllRules(
    "protected node per phrase",
    (size) =>
      Array.from({ length: Math.floor(size / 11) * 3 }, (_, index) => ({
        value: ["Texte, ", "x:", " ?"][index % 3],
        ...(index % 3 === 1 ? { protected: true } : {}),
      })),
  ),
  {
    name: "edits refining one changed piece",
    make: (size) => "a".repeat(size),
    rules: LEDGER_RULES,
    modes: ["fix"],
  },
];

/** Runs one case on one input. */
export function runCase(
  scalingCase: ScalingCase,
  mode: RuleMode,
  input: ScalingInput,
): unknown {
  return runPipeline(input, scalingCase.rules, { locale: "fr-FR", mode });
}

/**
 * A text of `size` characters and one change every six characters (issue
 * #80), for `applyTextChanges`.
 */
export function manyChanges(
  size: number,
): { text: string; changes: Omit<TextChange, "id">[] } {
  const text = "abcdef".repeat(Math.ceil(size / 6)).slice(0, size);
  const changes: Omit<TextChange, "id">[] = [];
  for (let start = 0; start + 1 <= size; start += 6) {
    changes.push({
      segmentIndex: 0,
      start,
      end: start + 1,
      expected: text[start],
      replacement: "AB",
      ruleIds: ["x-bench.apply"],
    });
  }
  return { text, changes };
}

/** Applies the changes of `manyChanges()`. */
export function applyMany(
  input: { text: string; changes: Omit<TextChange, "id">[] },
): unknown {
  return applyTextChanges(input.text, input.changes);
}

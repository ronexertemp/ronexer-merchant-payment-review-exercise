#!/usr/bin/env node
// Synthetic input-token replay estimate. See evidence/README.md.
// Usage: npm run usage -- <context-plan.json>             price any plan
//        npm run usage -- --compare <context-plan.json>   the exercise comparison against the fixed baseline
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CATALOG_PATH = fileURLToPath(new URL('../evidence/token-catalog.json', import.meta.url));
const BASELINE_PATH = fileURLToPath(new URL('../evidence/context-baseline.json', import.meta.url));

/** The exercise comparison uses exactly these stages, once each, in this order. */
export const COMPARISON_STAGES = ['plan', 'implement', 'verify'];

export function loadCatalog(path = CATALOG_PATH) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Charges every listed read, repeats included. Throws on malformed plans or unknown sources. */
export function estimate(plan, catalog) {
  if (!plan || typeof plan !== 'object' || !Array.isArray(plan.stages) || plan.stages.length === 0) {
    throw new Error('Plan must be an object with a non-empty "stages" array.');
  }
  const stages = plan.stages.map((entry, i) => {
    if (!entry || typeof entry.stage !== 'string' || entry.stage.trim() === '') {
      throw new Error(`stages[${i}] needs a non-empty "stage" name.`);
    }
    if (!Array.isArray(entry.reads)) {
      throw new Error(`stages[${i}] ("${entry.stage}") needs a "reads" array.`);
    }
    const tokens = entry.reads.reduce((sum, source) => {
      if (typeof source !== 'string' || !Object.hasOwn(catalog, source)) {
        throw new Error(`Unknown context source ${JSON.stringify(source)} in stage "${entry.stage}". Known: ${Object.keys(catalog).join(', ')}.`);
      }
      return sum + catalog[source];
    }, 0);
    return { stage: entry.stage, tokens };
  });
  return { stages, total: stages.reduce((sum, s) => sum + s.tokens, 0) };
}

/** Throws unless the plan lists exactly COMPARISON_STAGES, once each and in order. */
export function checkComparisonStages(plan) {
  const names = plan.stages.map((s) => s.stage);
  const ok = names.length === COMPARISON_STAGES.length && names.every((name, i) => name === COMPARISON_STAGES[i]);
  if (!ok) {
    throw new Error(
      `A comparison plan must list exactly the stages ${COMPARISON_STAGES.join(', ')}, once each and in that order. Got: ${names.join(', ') || '(none)'}.`,
    );
  }
}

/** Prices both plans and checks the candidate's stages. Returns per-stage rows and totals. */
export function compare(candidatePlan, baselinePlan, catalog) {
  const candidate = estimate(candidatePlan, catalog);
  const baseline = estimate(baselinePlan, catalog);
  checkComparisonStages(candidatePlan);
  checkComparisonStages(baselinePlan);
  const rows = COMPARISON_STAGES.map((stage, i) => ({
    stage,
    baseline: baseline.stages[i].tokens,
    candidate: candidate.stages[i].tokens,
  }));
  return { rows, baseline: baseline.total, candidate: candidate.total, difference: candidate.total - baseline.total };
}

function readPlan(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`Cannot read plan ${file}: ${err.message}`, { cause: err });
  }
}

const fmt = (n) => n.toLocaleString('en-US');
const signed = (n) => (n > 0 ? `+${fmt(n)}` : fmt(n));

function main(argv) {
  const comparing = argv[0] === '--compare';
  const files = comparing ? argv.slice(1) : argv;
  if (files.length !== 1) {
    throw new Error('Usage: npm run usage -- <context-plan.json>  |  npm run usage -- --compare <context-plan.json>');
  }
  const [file] = files;
  const catalog = loadCatalog();

  if (comparing) {
    const result = compare(readPlan(file), readPlan(BASELINE_PATH), catalog);
    console.log(`Comparison: ${file} against evidence/context-baseline.json`);
    console.log(`  ${'stage'.padEnd(9)}  ${'baseline'.padStart(8)}  ${'candidate'.padStart(9)}  ${'difference'.padStart(10)}`);
    for (const r of result.rows) {
      console.log(`  ${r.stage.padEnd(9)}  ${fmt(r.baseline).padStart(8)}  ${fmt(r.candidate).padStart(9)}  ${signed(r.candidate - r.baseline).padStart(10)}`);
    }
    console.log(`  ${'total'.padEnd(9)}  ${fmt(result.baseline).padStart(8)}  ${fmt(result.candidate).padStart(9)}  ${signed(result.difference).padStart(10)}  synthetic input tokens`);
    return;
  }

  const { stages, total } = estimate(readPlan(file), catalog);
  const width = Math.max(5, ...stages.map((s) => s.stage.length));
  console.log(`Context plan: ${file}`);
  for (const s of stages) console.log(`  ${s.stage.padEnd(width)}  ${fmt(s.tokens).padStart(7)}`);
  console.log(`  ${'total'.padEnd(width)}  ${fmt(total).padStart(7)}  synthetic input tokens`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(`usage: ${err.message}`);
    process.exit(1);
  }
}

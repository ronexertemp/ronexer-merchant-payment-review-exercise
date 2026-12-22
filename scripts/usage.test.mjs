// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { compare, estimate, loadCatalog } from './usage.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const script = join(root, 'scripts/usage.mjs');
const baselinePath = join(root, 'evidence/context-baseline.json');
const catalog = loadCatalog();
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));

const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
const writePlan = (text) => {
  const file = join(mkdtempSync(join(tmpdir(), 'usage-')), 'plan.json');
  writeFileSync(file, text);
  return file;
};
const stage = (name, reads = ['task']) => ({ stage: name, reads });

describe('usage replay', () => {
  it('keeps the fixed catalog weights', () => {
    expect(catalog).toEqual({
      task: 200,
      'payment-contract': 600,
      'rule-code': 900,
      tests: 700,
      ui: 1200,
      'full-test-log': 1800,
      'test-summary': 100,
    });
  });

  it('totals the baseline at 11,400', () => {
    const result = estimate(baseline, catalog);
    expect(result.stages).toEqual([
      { stage: 'plan', tokens: 3600 },
      { stage: 'implement', tokens: 3600 },
      { stage: 'verify', tokens: 4200 },
    ]);
    expect(result.total).toBe(11_400);
  });

  it('charges repeated reads every time', () => {
    const plan = { stages: [{ stage: 'a', reads: ['tests', 'tests'] }, { stage: 'b', reads: ['tests'] }] };
    expect(estimate(plan, catalog).total).toBe(2100);
  });

  it('prints per-stage costs and the total from the CLI', () => {
    const out = run(baselinePath);
    expect(out.status).toBe(0);
    expect(out.stdout).toMatch(/plan\s+3,600/);
    expect(out.stdout).toMatch(/verify\s+4,200/);
    expect(out.stdout).toMatch(/total\s+11,400/);
  });

  it.each([
    ['an unknown source', JSON.stringify({ stages: [{ stage: 'plan', reads: ['whole-repo'] }] }), /Unknown context source/],
    ['invalid JSON', '{ not json', /Cannot read plan/],
    ['a missing stages array', JSON.stringify([{ stage: 'plan', reads: ['task'] }]), /non-empty "stages"/],
    ['a stage without reads', JSON.stringify({ stages: [{ stage: 'plan' }] }), /"reads" array/],
    ['a stage without a name', JSON.stringify({ stages: [{ reads: ['task'] }] }), /"stage" name/],
  ])('rejects %s with a nonzero exit', (_label, text, message) => {
    const out = run(writePlan(text));
    expect(out.status).not.toBe(0);
    expect(out.stderr).toMatch(message);
  });

  it('rejects a missing file argument', () => {
    expect(run().status).not.toBe(0);
  });
});

describe('exercise comparison (--compare)', () => {
  it('reports per-stage totals and a signed difference', () => {
    // An artificial catalog and plans that check the arithmetic only. They stand for no real context source.
    const toyCatalog = { alpha: 10, beta: 40, gamma: 300 };
    const first = { stages: [stage('plan', ['gamma']), stage('implement', ['alpha', 'beta']), stage('verify', ['beta', 'beta'])] };
    const second = { stages: [stage('plan', ['alpha']), stage('implement', ['alpha', 'beta', 'gamma']), stage('verify', ['beta'])] };

    const lower = compare(second, first, toyCatalog);
    expect(lower.rows).toEqual([
      { stage: 'plan', baseline: 300, candidate: 10 },
      { stage: 'implement', baseline: 50, candidate: 350 },
      { stage: 'verify', baseline: 80, candidate: 40 },
    ]);
    expect(lower.baseline).toBe(430);
    expect(lower.candidate).toBe(400);
    expect(lower.difference).toBe(-30);
    expect(compare(first, second, toyCatalog).difference).toBe(30);
  });

  it('shows no difference when the fixed baseline is compared with itself', () => {
    const out = run('--compare', baselinePath);
    expect(out.status).toBe(0);
    expect(out.stdout).toMatch(/^\s*plan\s+3,600\s+3,600\s+0$/m);
    expect(out.stdout).toMatch(/^\s*implement\s+3,600\s+3,600\s+0$/m);
    expect(out.stdout).toMatch(/^\s*verify\s+4,200\s+4,200\s+0$/m);
    expect(out.stdout).toMatch(/^\s*total\s+11,400\s+11,400\s+0\s+synthetic input tokens$/m);
  });

  it('prints a positive difference for a deliberately redundant read', () => {
    // The baseline with one extra, pointless read in the plan stage.
    const redundant = {
      stages: baseline.stages.map((s) => (s.stage === 'plan' ? { ...s, reads: [...s.reads, 'task'] } : s)),
    };
    const out = run('--compare', writePlan(JSON.stringify(redundant)));
    expect(out.status).toBe(0);
    expect(out.stdout).toMatch(/^\s*plan\s+3,600\s+3,800\s+\+200$/m);
    expect(out.stdout).toMatch(/^\s*total\s+11,400\s+11,600\s+\+200\s+synthetic input tokens$/m);
  });

  it.each([
    ['a missing stage', [stage('plan'), stage('verify')]],
    ['a repeated stage', [stage('plan'), stage('implement'), stage('implement'), stage('verify')]],
    ['an extra stage', [stage('plan'), stage('implement'), stage('verify'), stage('review')]],
    ['stages out of order', [stage('implement'), stage('plan'), stage('verify')]],
  ])('rejects %s with a nonzero exit', (_label, stages) => {
    expect(() => compare({ stages }, baseline, catalog)).toThrow(/exactly the stages plan, implement, verify/);
    const out = run('--compare', writePlan(JSON.stringify({ stages })));
    expect(out.status).not.toBe(0);
    expect(out.stderr).toMatch(/exactly the stages plan, implement, verify/);
  });

  it('still prices the same plans without --compare', () => {
    const out = run(writePlan(JSON.stringify({ stages: [stage('implement'), stage('plan')] })));
    expect(out.status).toBe(0);
    expect(out.stdout).toMatch(/total\s+400/);
  });
});

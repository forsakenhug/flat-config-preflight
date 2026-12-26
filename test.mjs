import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

function run(config, ...flags) {
  return spawnSync(process.execPath, [
    fileURLToPath(new URL('./check.mjs', import.meta.url)),
    fileURLToPath(new URL('./fixtures/' + config + '.mjs', import.meta.url)),
    ...flags,
  ], { encoding: 'utf8' });
}

test('the direct grouping pattern misses rules on Promise exports', async () => {
  const { default: config } = await import('./fixtures/promise.mjs');
  assert.deepEqual([config].flat().flatMap(entry => Object.keys(entry.rules ?? {})), []);
  assert.equal((await config)[0].rules['no-debugger'], 'error');
});

test('async allowed: rule names remain visible without --require-sync', () => {
  const out = run('promise');
  assert.equal(out.status, 0);
  assert.deepEqual(JSON.parse(out.stdout), { asynchronous: true, declaredEnabled: ['no-debugger'] });
});

test('sync consumer can fail CI on a Promise export', () => {
  const out = run('promise', '--require-sync');
  assert.equal(out.status, 1);
  assert.match(out.stderr, /resolved default export/);
});

test('awaiting before exporting preserves rules and passes the guard', () => {
  const out = run('resolved', '--require-sync');
  assert.equal(out.status, 0);
  assert.deepEqual(JSON.parse(out.stdout), { asynchronous: false, declaredEnabled: ['no-debugger'] });
});

test('rejected config is a visible failure', () => {
  const out = run('rejected', '--require-sync');
  assert.equal(out.status, 1);
  assert.match(out.stderr, /Configuration lookup failed/);
});

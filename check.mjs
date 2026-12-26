import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [input, ...flags] = process.argv.slice(2);
if (!input || flags.some(flag => flag !== '--require-sync')) {
  console.error('Usage: node check.mjs <trusted-config.mjs> [--require-sync]');
  process.exit(2);
}

try {
  const module = await import(pathToFileURL(resolve(input)).href);
  if (!Object.hasOwn(module, 'default')) throw new TypeError('No default export');
  const raw = module.default;
  const asynchronous = raw != null && typeof raw.then === 'function';
  const config = await raw;
  const entries = Array.isArray(config) ? config : [config];
  if (!entries.every(entry => entry && typeof entry === 'object' && !Array.isArray(entry))) {
    throw new TypeError('Expected a config object or a flat list of config objects');
  }
  const declared = new Set();
  for (const entry of entries) {
    for (const [key, value] of Object.entries(entry.rules ?? {})) {
      const severity = Array.isArray(value) ? value[0] : value;
      if ([1, 2, 'warn', 'error'].includes(severity)) declared.add(key);
    }
  }
  console.log(JSON.stringify({ asynchronous, declaredEnabled: [...declared].sort() }, null, 2));
  if (asynchronous && flags.includes('--require-sync')) {
    console.error('Expected a resolved default export. For ESM, try: export default await config;');
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

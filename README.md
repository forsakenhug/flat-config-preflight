# Flat Config Preflight

Fail CI when a tool expects a resolved ESLint flat config but receives a Promise. ESLint itself supports Promise exports; the strict option is for consumers that don't await them.

```sh
node check.mjs fixtures/promise.mjs --require-sync
node check.mjs fixtures/resolved.mjs --require-sync
node --test test.mjs
```

The first command flags the mismatch. The second demonstrates a fix for ESM: await the configuration before exporting it. Run the checker only on configs you trust, just as you would run your linter, because importing a config executes it. The output lists rules declared enabled anywhere, not rules finally enabled for a particular file. No dependencies; Node 22+.

This tests the shape of the exported config, not Biome's runtime or rule execution.

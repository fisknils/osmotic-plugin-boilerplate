# Contributing

## Pushing back

Agreeing with a request isn't the same as helping. Before acting on one, check three things:

- **Is it a good idea?** Would it hurt osmotic, its users or its maintainability, for example by breaking the API without
  need, making defaults less polite, adding a heavy dependency, or weakening a test or check?
- **Does it solve the problem?** Would it fix the issue it's meant to, or only a symptom, or something else?
- **Is this the right approach?** Or is there a clearly better one: simpler, more reliable, cheaper to maintain, or
  already built in?

If any answer is no, say so before doing the work: what the problem is, why, what you'd do instead, and what that costs.
Keep it short, give a recommendation, and let the maintainer decide. Don't quietly do something other than what was
asked, and don't quietly do what was asked either.

The same goes for problems found during the work: when an approach turns out not to work, or something better shows up,
stop and say so instead of finishing it anyway.

Push back once, clearly. If the maintainer still wants it after hearing the objection, do it as asked, and record the
objection and the decision under Decisions in `PLAN.md` (add the section if the plan doesn't have one).

## Branches

- For every new feature, create a feature branch named `feature/branch-name`.
- For every fix, create a fix branch named `fix/branch-name`.

## Plan

Every branch has a `PLAN.md` in the repository root, written before any code. Keep it up to date while working.

```md
# <Branch name>

## Prompts

Every prompt that shaped this branch, in order. Append new ones as they arrive. A prompt alone often makes no sense
("ok", "yes, do that"), so start each with a short note on what it responds to: the question, suggestion or result it
reacts to, or the state of the work when it came in. Then quote the prompt verbatim. A reader of the plan or the pull
request should understand each prompt without the conversation.

1. Claude found that `src/writer.ts` defines a class but isn't named after it, and asked whether to rename it.

   > ok

## Interpretation

What the prompts are understood to ask for, in your own words. Write it before any code, so a misreading is caught early.

## Type

Feature, Bugfix or Other (formatting, documentation, dependency updates and so on).

## Breaking change

Yes or no, and if yes, what breaks and how to migrate.

## Version bump

Major, minor, patch or none, following from the type and whether it breaks.

## Scope

What this branch does, and what it deliberately leaves out.

## Acceptance criteria

- [ ] Checkable statements. Each one is covered by an automated test, or says why it can't be.

## Affected public API

Commands, export types, fetch middleware, options and TypeScript types that are added, changed or removed.

## Impact on the rest of the codebase

- Checked: what was searched or reviewed, such as callers of every changed function or type, modules importing
  changed files, the osmotic APIs the plugin relies on, examples, docs, and other plugins that register the same
  commands or export types.
- Found: every effect outside the intended change, or "None". "None" only counts with the list above filled in.

## Decisions

Questions that came up while working, and how they were answered.

## Verification

How each acceptance criterion was checked, and anything left unchecked.

## Follow-ups

Work this branch causes elsewhere, such as osmotic itself, other plugins, publish order, or docs.
```

For changes of type Other, the Prompts, Interpretation, Type and Version bump sections are enough.

## Tests

New features and bugfixes come with automated tests, written before the code:

1. Write tests for the acceptance criteria in `PLAN.md`. A bugfix starts with a test that reproduces the bug.
2. Run them and see them fail. A test that passes before the code exists doesn't test the change.
3. Write the code until the tests pass.

When a test fails against new code, fix the code, not the test. A test may only be changed after the code is written if the test itself is wrong: it has a bug, or it checks something the acceptance criteria don't require. In that case, record in the `Decisions` section of `PLAN.md` what was wrong with the test and why, before changing it. Changing a test to match what the code happens to do is never allowed.

Commit the tests before the code, so the history shows they came first.

### Writing tests

- Use `node:test` and `node:assert/strict`. Tests are TypeScript, run with `tsx`, and import the plugin from `src/` and osmotic from `osmotic`, loading the plugin through `Osmotic.plugins()` the way users do. The only exception is `test/package.ts`, which checks the build in `dist/`.
- osmotic is a peer dependency, which npm installs from the registry, so the tests run against the published osmotic version in `package-lock.json`. When a change depends on unreleased osmotic behavior, say so in `PLAN.md` under Follow-ups.
- Serve pages with `createSite()` from `test/helpers/`: it maps paths to pages on a local HTTP server and records every request in `site.requests`. Use `openSite(t, pages)`, which closes the site when test `t` ends.
- Put sites that several tests share in `test/helpers/sites/`, and add pages to them when a test needs a situation real sites have. Keep one-off pages for details only one test needs.
- Run chains with `scrape()` from `test/helpers/`, which returns the rows and every event of the run.
- Write files to a directory from `tempDir(t)` in `test/helpers/`, which creates it with `fs.mkdtempSync()` and removes it when test `t` ends.
- Check files an exporter writes byte for byte, including encoding and line endings, since the programs reading them depend on them.
- Never use `data:` URLs or real websites. Pages behind `data:` URLs can't link to each other and skip the HTTP layer, and real websites make tests slow and flaky.
- Paths without an entry return 404, so a site without `/robots.txt` allows everything.
- Plugins and export types are registered globally and can't be removed, so load each plugin configuration once per test file, before the tests, and give extra export types names unique to the file. Each test file runs in its own process.
- Branches run concurrently, so rows can reach the exporter in any order. Build chains whose row order is fixed, such as `find()` over a single page with no request in between, or compare rows sorted.
- A test that exposes a bug in existing code keeps its assertion as written. Mark it `{ todo: '<reason>' }` so it is reported without failing the run, record the bug in `PLAN.md` under Follow-ups, and fix it on a `fix/` branch that removes the `todo`.

### Skipping tests

A bugfix may skip the automated test only when one isn't practical, such as for packaging or install problems, documentation, or behavior that depends on real sites, timing or the environment. "It takes effort" is not a reason. Type-only fixes are tested in `test-d/`. When skipping, the `Verification` section of `PLAN.md` must say why a test isn't practical, and how the fix was checked instead, as steps someone else can repeat.

## Commits

- Commit messages should be short and informative.
- If needed, split up changes (files) into several commits for more valuable commit messages.

## Pull requests

Changes reach `master` only through pull requests on GitHub. `master` is protected: it needs a pull request, the checks in
`.github/workflows/test.yml` (`npm test` on Node.js 22 and 24, and the Prettier check) must pass on a branch that is up to
date with `master`, and force pushes and deleting the branch are blocked, for admins too. No approval is required, since
GitHub doesn't let authors approve their own pull requests.

1. Push the branch and open a pull request with `gh pr create`. Use the branch's `PLAN.md` as the description, so the plan
   is kept on GitHub after the file is removed.
2. When the branch is ready, go through [Before merging to master](#before-merging-to-master) and push.
3. Wait for the checks with `gh pr checks --watch`. If one fails, fix the cause; never weaken a check to get it green.
4. Merge with `gh pr merge --merge --delete-branch`, which makes the merge commit and deletes the branch on GitHub and
   locally, then `git pull` on `master`.

If `master` moved on meanwhile, rebase the branch onto it and push with `git push --force-with-lease`. Force pushes are
fine on your own branch, never on `master`.

## Changes in osmotic

When work here needs a change in osmotic itself, such as a new hook in its plugin API, request it with an issue on
[fisknils/osmotic](https://github.com/fisknils/osmotic). Don't change osmotic from this repo's branch, and don't work
around the missing feature here without saying so.

1. Open the issue with `gh issue create --repo fisknils/osmotic`. Say what this plugin needs and why, what it can't do
   with the current API, and a proposed API if there is one. A reader of the issue should understand it without this
   repo's `PLAN.md`.
2. Link the issue in `PLAN.md`: under Decisions if the branch waits for it, under Follow-ups if it doesn't.
3. Depend on the change only once it is released, and raise the `osmotic` peer dependency to that version.

## Before merging to master

- Every acceptance criterion in `PLAN.md` is ticked off, or the plan says why it was dropped.
- `npm test` passes.
- Bump the version in `package.json` according to [semantic versioning](https://semver.org/).
- Update `CHANGELOG.md`.
- Read `README.md` and determine whether an update is necessary.
- Check that the `osmotic` peer dependency range still matches the oldest osmotic version the plugin works with.
- Remove `PLAN.md` in a final commit. It stays in the branch's history, which the merge commit keeps reachable.

## After merging to master

- Delete the source branch (`gh pr merge --delete-branch` does this).
- Make sure the osmotic version in the peer dependency range is published, then run `npm run build` and `npm publish`.

## Project structure

Source code goes in `src/`, grouped into folders by role. `src/` holds only the entry points and those folders:

```
src/
  index.cts          CommonJS entry point: module.exports is the plugin factory itself
  index.mts          ESM entry point: re-exports the CommonJS build
  commands/          chainable commands, one Command class per file, re-exported from index.ts
  exporters/         export types, one Exporter class per file, re-exported from index.ts
  core/              the plugin factory and stateful classes
  types/             public types, and the declarations merged into osmotic
  errors/            custom error classes, one class per file
  utils/             small, self-contained helpers, one concern per file
test/                runtime tests, one file per feature
  helpers/           shared test fixtures, such as the local HTTP test server
test-d/              type-level tests, one file per feature; compiled, never run
examples/            runnable examples, published with the package
dist/                build output (not committed)
```

- `index.cts` exports the factory function, so `require('osmotic-plugin-boilerplate')` can go straight into `Osmotic.plugins()`, and called with options it returns a configured plugin. Keep that shape.
- `commands/`: one command per file, a class extending `Command` from `core/Command.ts`, named after its class in PascalCase (`Pause.ts` for `.pause()`). The constructor takes the method's arguments and checks them; `run(ctx, next)` is the step. Each file declares its chain method on osmotic's `Osmotic` interface with `ConstructorParameters<typeof Pause>`, next to the class, and is re-exported from `commands/index.ts`, which the plugin registers from and the entry points import so callers get the declarations. Every export of `commands/index.ts` must be a command class. `CommandClass` checks at compile time that the method is declared and that the constructor takes the declared method's arguments.
- `exporters/`: one export type per file, a class extending `Exporter` from `core/Exporter.ts`, named after its class in PascalCase (`JsonLines.ts` for `'jsonl'`). The constructor gets the step's target and options (`{}` without options), `write(data)` takes each row and `end()` flushes and closes. The target is the string passed to `.export()`, which osmotic calls `file` but passes through as is, so it can be a file path, a spreadsheet ID, an index name or a URL. Each file declares its type on osmotic's `ExportTypes` interface and its options interface next to the class, and is re-exported from `exporters/index.ts` (with `type` for the options), which the plugin registers from and the entry points import so callers get the declarations. Every value exported from `exporters/index.ts` must be an exporter class. `ExporterClass` checks at compile time that the type is declared in `ExportTypes`, that the constructor takes the options declared there, and that every option is optional; public options types are also re-exported from the entry points.
- `core/`: the plugin factory and stateful classes. A file that defines a class is named after it in PascalCase (`PagePool.ts`); other files are kebab-case (`plugin.ts`).
- `types/`: only types and interfaces, no runtime code. Split by concern (`options.ts`). Declarations merged into osmotic (`declare module 'osmotic'`) live here, except those for commands and export types, which live with their class, in a file both entry points import, so every caller gets them. Everything public is re-exported from the entry points.
- `errors/`: every custom error class gets its own file named after the class. Add the folder with the first one; until then, plain `Error` is fine.
- `utils/`: pure functions that don't import from `core/`, in kebab-case files named after what they do. Add the folder with the first one.
- Code moves into the folder its role matches. A file that mixes roles is split: a class goes to `core/`, the types it exposes to `types/`.
- `test/`: one kebab-case file per feature or behavior (`options.ts`, `export.ts`), not one file per source file. Shared setup lives in `test/helpers/`, exported through `test/helpers/index.ts`. See [Writing tests](#writing-tests).
- `test-d/`: type tests for the public API as CommonJS and ES module callers see it, one file per feature, using `@ts-expect-error` for calls that must not compile.

TypeScript config is layered:

- `tsconfig.json`: the compiler options and every file that is type-checked (`src`, `test` and `test-d`), with `noEmit`. Editors only read files named `tsconfig.json`, so this is the config they check every file against, and the one `npm test` type-checks with.
- `tsconfig.dist.json`: extends it for the build: only `src`, emitted to `dist` with declarations and source maps.

`npm run build` compiles with `tsconfig.dist.json`. `npm test` builds, type-checks everything with `tsconfig.json`, and then runs `test/*.ts`. The `files` field in `package.json` publishes `dist`, `examples` and `README.md`, and `main`, `types` and `exports` point into `dist`.

When you add a file, put it where this layout says it belongs. Moving existing files into this layout is a refactor of its own, on its own branch, with no behavior changes.

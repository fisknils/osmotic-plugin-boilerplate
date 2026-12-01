# osmotic-plugin-boilerplate

An [osmotic](https://www.npmjs.com/package/osmotic) plugin that does something useful.

## Installation

```sh
npm install osmotic osmotic-plugin-boilerplate
```

`osmotic` (3.3.0 or later) is a peer dependency, so install it alongside the plugin.

## Usage

Load the plugin once, before building any chains:

```js
// CommonJS
const { Osmotic } = require('osmotic');
Osmotic.plugins([require('osmotic-plugin-boilerplate')]);

// ES modules / TypeScript
import { Osmotic } from 'osmotic';
import boilerplate from 'osmotic-plugin-boilerplate';
Osmotic.plugins([boilerplate]);
```

## Options

Pass options to the plugin:

```js
Osmotic.plugins([require('osmotic-plugin-boilerplate')({})]);
```

| Option | Default | Description |
| ------ | ------- | ----------- |

## TypeScript

Type declarations are included for both entry points. The `BoilerplatePluginOptions` type is exported.

## Development

```sh
npm install            # install dependencies (does not build)
npm run build          # clean dist/ and compile src/ with tsc (also runs before npm publish)
npm test               # build, type check everything, and run the tests with tsx
npm run format         # format everything with Prettier
npm run format:check   # check formatting without writing
```

| File                              | Responsibility                   |
| --------------------------------- | -------------------------------- |
| `src/core/plugin.ts`              | The plugin factory               |
| `src/core/Command.ts`             | Base class for commands          |
| `src/commands/`                   | Chainable commands, one per file |
| `src/core/Exporter.ts`            | Base class for export types      |
| `src/exporters/`                  | Export types, one per file       |
| `src/types/options.ts`            | Plugin options                   |
| `src/index.cts` / `src/index.mts` | CommonJS and ESM entry points    |

## License

ISC

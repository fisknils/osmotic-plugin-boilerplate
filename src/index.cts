import type { OsmoticPlugin } from 'osmotic';
import { boilerplate as create } from './core/plugin.js';
import type * as types from './types/options.js';
// Loads what each command and exporter declares in osmotic, for callers of the build too
import './commands/index.js';
import './exporters/index.js';

/**
 * Load it once, before building chains:
 *
 * ```js
 * Osmotic.plugins([require('osmotic-plugin-boilerplate')]);
 * // or, with options:
 * Osmotic.plugins([require('osmotic-plugin-boilerplate')({})]);
 * ```
 */
function boilerplate(options?: types.BoilerplatePluginOptions): OsmoticPlugin {
	return create(options);
}

namespace boilerplate {
	export type BoilerplatePluginOptions = types.BoilerplatePluginOptions;
}

// module.exports is the function itself, so require() can pass it straight to plugins()
export = boilerplate;

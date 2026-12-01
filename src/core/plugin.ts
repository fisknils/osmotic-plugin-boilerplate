import type { OsmoticPlugin } from 'osmotic';
import * as commands from '../commands/index.js';
import * as exporters from '../exporters/index.js';
import type { BoilerplatePluginOptions } from '../types/options.js';
import { Command } from './Command.js';
import { Exporter } from './Exporter.js';

/** Create the plugin. Pass it to `Osmotic.plugins()` before building chains. */
export function boilerplate(options: BoilerplatePluginOptions = {}): OsmoticPlugin {
	return {
		// Unique: osmotic refuses to load two plugins with the same name
		name: 'osmotic-plugin-boilerplate',
		// Chainable commands, from the classes in src/commands/
		commands: Command.collect(Object.values(commands)),
		// Export types for .export(type, file, options), from the classes in src/exporters/
		exporters: Exporter.collect(Object.values(exporters)),
		// Fetch middleware, run on every request
		fetch: [],
	};
}

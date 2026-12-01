import type { ExportTypes } from 'osmotic';
import type { Exporter } from '../core/Exporter.js';

/**
 * A class in `src/exporters/`: an {@link Exporter} for an export type declared in osmotic's
 * `ExportTypes`, taking the options declared there. Every option must be optional, since
 * `.export()` may be called without options.
 */
export type ExporterClass = {
	[T in keyof ExportTypes & string]: {} extends ExportTypes[T]
		? {
				/** The type name `.export()` takes, such as `'jsonl'`. */
				readonly type: T;
				new (target: string, options: ExportTypes[T]): Exporter<any>;
			}
		: never;
}[keyof ExportTypes & string];

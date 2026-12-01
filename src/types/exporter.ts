import type { Exporter } from '../core/Exporter.js';

/** A class in `src/exporters/`: an {@link Exporter} and the export type it registers. */
export interface ExporterClass {
	/** The type name `.export()` takes, such as `'jsonl'`. */
	readonly type: string;
	new (target: string, options: any): Exporter<any>;
}

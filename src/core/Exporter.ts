import type { Data, Exporter as OsmoticExporter, ExporterFactory } from 'osmotic';
import type { ExporterClass } from '../types/exporter.js';

type AnyExporterClass = { readonly type: string; new (target: string, options: object): Exporter<any> };

/**
 * An export type for `.export(type, target, options)`, one per file in `src/exporters/`.
 * The constructor takes the step's target and options, `write()` takes each row and
 * `end()` flushes and closes.
 *
 * The target is the string passed to `.export()`, which osmotic calls `file` but passes
 * through as is: a file path, a spreadsheet ID, an Elasticsearch index, a URL, whatever the
 * export type writes to. osmotic only shows it in its log, as in "Wrote 12 row(s) to …".
 *
 * An exporter is created on the first row of each run, so a run without rows never
 * creates one, and each run gets a new one. Rows from concurrent branches arrive in no
 * particular order, and a promise `write()` returns is awaited before the branch goes on.
 *
 * @typeParam O - The options the type takes. Every option must be optional: without
 * options, the constructor gets `{}`.
 *
 * @example
 * ```ts
 * // src/exporters/JsonLines.ts
 * declare module 'osmotic' {
 * 	interface ExportTypes {
 * 		jsonl: JsonLinesOptions;
 * 	}
 * }
 *
 * export interface JsonLinesOptions {
 * 	fields?: string[];
 * }
 *
 * export class JsonLines extends Exporter<JsonLinesOptions> {
 * 	static readonly type = 'jsonl';
 * 	private readonly out = createWriteStream(this.target);
 *
 * 	write(data: Data) {
 * 		this.out.write(JSON.stringify(data, this.options.fields) + '\n');
 * 	}
 *
 * 	end() {
 * 		return new Promise<void>((resolve) => this.out.end(resolve));
 * 	}
 * }
 *
 * // src/exporters/index.ts
 * export { JsonLines, type JsonLinesOptions } from './JsonLines.js';
 * ```
 */
export abstract class Exporter<O extends object = {}> implements OsmoticExporter {
	/**
	 * @param target - What to write to, as passed to `.export()`: a file path, an ID, a name.
	 * @param options - The options passed to `.export()`, or `{}`.
	 */
	constructor(
		protected readonly target: string,
		protected readonly options: O,
	) {}

	/** Write one row: the data of a branch that reached the step. May be async. */
	abstract write(data: Data): unknown;

	/** Flush and close: the file, the connection, the batch not yet sent. Called once when the run ends, also when it failed; may be async. */
	abstract end(): unknown;

	/**
	 * The `exporters` of a plugin, from exporter classes.
	 *
	 * @throws If two classes have the same `type`.
	 */
	static collect(classes: readonly ExporterClass[]): Record<string, ExporterFactory> {
		const out: Record<string, ExporterFactory> = {};
		// ExporterClass checked each class against its declared type. It is never while no type
		// is declared, so read the classes as any exporter class here.
		for (const C of classes as readonly AnyExporterClass[]) {
			if (Object.hasOwn(out, C.type)) throw new Error(`Two exporters are called "${C.type}"`);
			out[C.type] = (target, options) => new C(target, options ?? {});
		}
		return out;
	}
}

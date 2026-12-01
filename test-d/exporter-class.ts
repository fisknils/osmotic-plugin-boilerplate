// What Exporter.collect() accepts: classes for declared export types, taking their options
import { Exporter } from '../src/core/Exporter.js';

declare module 'osmotic' {
	interface ExportTypes {
		'td-rows': { limit?: number };
		'td-required': { index: string };
	}
}

abstract class Discard<O extends object> extends Exporter<O> {
	write() {}
	end() {}
}

class Rows extends Discard<{ limit?: number }> {
	static readonly type = 'td-rows';
}
Exporter.collect([Rows]);

class Undeclared extends Discard<{}> {
	static readonly type = 'td-undeclared';
}
// @ts-expect-error: the type isn't declared in ExportTypes
Exporter.collect([Undeclared]);

class WrongOptions extends Discard<{ limit?: string }> {
	static readonly type = 'td-rows';
}
// @ts-expect-error: the options aren't the ones declared for the type
Exporter.collect([WrongOptions]);

class Required extends Discard<{ index: string }> {
	static readonly type = 'td-required';
}
// @ts-expect-error: a declared option is required, but .export() may be called without options
Exporter.collect([Required]);

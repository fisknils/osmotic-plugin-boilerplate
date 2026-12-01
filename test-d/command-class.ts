// What Command.collect() accepts: classes for declared methods, taking their arguments
import type { Context, Next } from 'osmotic';
import { Command } from '../src/core/Command.js';

declare module 'osmotic' {
	interface Osmotic {
		tdWait(ms: number, label?: string): this;
	}
}

abstract class Pass extends Command {
	run(ctx: Context, next: Next) {
		return next(ctx);
	}
}

class Wait extends Pass {
	static readonly method = 'tdWait';
	constructor(ms: number, label?: string) {
		super();
	}
}
Command.collect([Wait]);

class Undeclared extends Pass {
	static readonly method = 'tdUndeclared';
}
// @ts-expect-error: the method isn't declared on Osmotic
Command.collect([Undeclared]);

class WrongArguments extends Pass {
	static readonly method = 'tdWait';
	constructor(ms: string) {
		super();
	}
}
// @ts-expect-error: the constructor doesn't take the declared method's arguments
Command.collect([WrongArguments]);

class NoMethod extends Pass {}
// @ts-expect-error: the class has no method name
Command.collect([NoMethod]);

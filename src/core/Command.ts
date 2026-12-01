import type { Context, Next, Osmotic, Step } from 'osmotic';
import type { CommandClass } from '../types/command.js';

type AnyCommandClass = { readonly method: string; new (...args: unknown[]): Command };

/**
 * A chainable command, one per file in `src/commands/`. The constructor takes the
 * arguments the chain method is called with, and `run()` is the step.
 *
 * A command is created once per call in a chain, when the chain is built, so the
 * constructor is the place to check arguments: a mistake throws right away, not in the
 * middle of a run. `run()` is called for every branch reaching the step, concurrently, so
 * keep per-branch state in `ctx`, not on `this`.
 *
 * @example
 * ```ts
 * // src/commands/Pause.ts
 * declare module 'osmotic' {
 * 	interface Osmotic {
 * 		pause(...args: ConstructorParameters<typeof Pause>): this;
 * 	}
 * }
 *
 * export class Pause extends Command {
 * 	static readonly method = 'pause';
 *
 * 	constructor(private readonly ms: number) {
 * 		super();
 * 		if (!(ms >= 0)) throw new TypeError('pause() takes a number of milliseconds');
 * 	}
 *
 * 	run(ctx: Context, next: Next) {
 * 		return sleep(this.ms).then(() => next(ctx));
 * 	}
 * }
 *
 * // src/commands/index.ts
 * export { Pause } from './Pause.js';
 * ```
 */
export abstract class Command {
	/** The chain the command was added to. Set after the constructor returns. */
	protected chain!: Osmotic;

	/**
	 * The step: continue with `next(ctx)` once, several times to branch, or not at all to
	 * stop the branch. Return `next()`'s promise rather than awaiting it, so the page isn't
	 * kept alive meanwhile.
	 */
	abstract run(ctx: Context, next: Next): Promise<void>;

	/**
	 * The `commands` of a plugin, from command classes.
	 *
	 * @throws If two classes have the same `method`.
	 */
	static collect(classes: readonly CommandClass[]): Record<string, (this: Osmotic, ...args: any[]) => Step> {
		const out: Record<string, (this: Osmotic, ...args: any[]) => Step> = {};
		// CommandClass checked each class against its declared method, so read the classes as
		// any command class here
		for (const C of classes as readonly AnyCommandClass[]) {
			if (Object.hasOwn(out, C.method)) throw new Error(`Two commands are called "${C.method}"`);
			out[C.method] = function (this: Osmotic, ...args: unknown[]): Step {
				const command = new C(...args);
				command.chain = this;
				return (ctx, next) => command.run(ctx, next);
			};
		}
		return out;
	}
}

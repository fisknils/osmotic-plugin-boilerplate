import type { Osmotic } from 'osmotic';
import type { Command } from '../core/Command.js';

/**
 * A class in `src/commands/`: a {@link Command} for a chain method declared on osmotic's
 * `Osmotic` interface, whose constructor takes that method's arguments.
 */
export type CommandClass = {
	[M in keyof Osmotic & string]: Osmotic[M] extends (...args: infer A) => Osmotic
		? {
				/** The method name chains call it by, such as `'pause'`. */
				readonly method: M;
				new (...args: A): Command;
			}
		: never;
}[keyof Osmotic & string];

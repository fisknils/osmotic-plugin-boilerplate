import type { Command } from '../core/Command.js';

/** A class in `src/commands/`: a {@link Command} and the chain method it adds. */
export interface CommandClass {
	/** The method name chains call it by, such as `'pause'`. */
	readonly method: string;
	new (...args: any[]): Command;
}

import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Osmotic, type Context, type Next } from 'osmotic';
import { Command } from '../src/core/Command.js';
import { openSite, scrape, sortBy } from './helpers/index.js';

// Commands declare their chain method the way a file in src/commands/ does
declare module 'osmotic' {
	interface Osmotic {
		label(...args: ConstructorParameters<typeof Label>): this;
		chainId(): this;
	}
}

class Label extends Command {
	static readonly method = 'label';

	constructor(
		private readonly field: string,
		private readonly value: string,
	) {
		super();
		if (!field) throw new TypeError('label() needs a field');
	}

	run(ctx: Context, next: Next) {
		return next({ ...ctx, data: { ...ctx.data, [this.field]: this.value } });
	}
}

const chains = new WeakMap<Osmotic, string>();

class ChainId extends Command {
	static readonly method = 'chainId';

	run(ctx: Context, next: Next) {
		return next({ ...ctx, data: { ...ctx.data, chain: chains.get(this.chain) } });
	}
}

before(() => Osmotic.plugins([{ name: 'test-commands', commands: Command.collect([Label, ChainId]) }]));

const site = { '/': '<ul><li>A</li><li>B</li></ul>' };

test('the constructor gets the arguments and run() is called for every branch', async (t) => {
	const { url } = await openSite(t, site);
	const { rows } = await scrape(Osmotic.get(url()).find('li').set({ name: '' }).label('shop', 'lamps'));
	assert.deepEqual(sortBy(rows, 'name'), [
		{ name: 'A', shop: 'lamps' },
		{ name: 'B', shop: 'lamps' },
	]);
});

test('each call in a chain is its own command', async (t) => {
	const { url } = await openSite(t, site);
	const { rows } = await scrape(Osmotic.get(url()).label('a', '1').label('b', '2'));
	assert.deepEqual(rows, [{ a: '1', b: '2' }]);
});

test('this.chain is the chain the command was added to', async () => {
	const chain = new Osmotic();
	chains.set(chain, 'first');
	const { rows } = await scrape(chain.chainId());
	assert.deepEqual(rows, [{ chain: 'first' }]);
});

test('a constructor that throws fails when the chain is built, not when it runs', () => {
	assert.throws(() => new Osmotic().label('', 'x'), /needs a field/);
});

test('collect() refuses two commands with the same method', () => {
	class Other extends Label {}
	assert.throws(() => Command.collect([Label, Other]), /Two commands are called "label"/);
});

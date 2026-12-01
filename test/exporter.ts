import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Osmotic, type Data } from 'osmotic';
import { Exporter } from '../src/core/Exporter.js';
import { openSite, scrape, sortBy } from './helpers/index.js';

// Exporters declare their type the way a file in src/exporters/ does
declare module 'osmotic' {
	interface ExportTypes {
		recorder: RecorderOptions;
	}
}

interface RecorderOptions {
	tag?: string;
}

// Every recorder created, in order
const made: Recorder[] = [];

class Recorder extends Exporter<RecorderOptions> {
	static readonly type = 'recorder';
	readonly rows: Data[] = [];
	ended = 0;

	constructor(target: string, options: RecorderOptions) {
		super(target, options);
		made.push(this);
	}

	get given() {
		return { target: this.target, options: this.options };
	}

	write(data: Data) {
		this.rows.push({ ...data, tag: this.options.tag });
	}

	end() {
		this.ended++;
	}
}

before(() => Osmotic.plugins([{ name: 'test-exporters', exporters: Exporter.collect([Recorder]) }]));

const site = { '/': '<ul><li>A</li><li>B</li></ul>' };

test('the constructor gets the target and options, write() every row, and end() is called once', async (t) => {
	const { url } = await openSite(t, site);
	made.length = 0;
	await scrape(Osmotic.get(url()).find('li').set({ name: '' }).export('recorder', 'products-index', { tag: 'x' }));
	assert.equal(made.length, 1);
	const [r] = made;
	assert.deepEqual(r.given, { target: 'products-index', options: { tag: 'x' } });
	assert.deepEqual(sortBy(r.rows, 'name'), [
		{ name: 'A', tag: 'x' },
		{ name: 'B', tag: 'x' },
	]);
	assert.equal(r.ended, 1);
});

test('without options, the constructor gets {}', async (t) => {
	const { url } = await openSite(t, site);
	made.length = 0;
	await scrape(Osmotic.get(url()).export('recorder', 'products-index'));
	assert.deepEqual(made[0].given.options, {});
});

test('each run gets its own exporter, and a run without rows none', async (t) => {
	const { url } = await openSite(t, site);
	made.length = 0;
	const chain = Osmotic.get(url()).export('recorder', 'products-index');
	await scrape(chain);
	await scrape(chain);
	await scrape(Osmotic.get(url()).find('.missing').export('recorder', 'empty-index'));
	assert.equal(made.length, 2);
	assert.notEqual(made[0], made[1]);
});

test('collect() refuses two exporters with the same type', () => {
	class Other extends Recorder {}
	assert.throws(() => Exporter.collect([Recorder, Other]), /Two exporters are called "recorder"/);
});

test('.export() checks the options the type declares', () => {
	// @ts-expect-error: tag is a string
	new Osmotic().export('recorder', 'products-index', { tag: 1 });
});

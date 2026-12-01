import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Osmotic } from 'osmotic';
import boilerplate = require('../src/index.cjs');
import { openSite, scrape } from './helpers/index.js';

before(() => Osmotic.plugins([boilerplate]));

test('chains run with the plugin loaded', async (t) => {
	const site = await openSite(t, { '/': '<h1>Hello</h1>' });
	const { rows } = await scrape(Osmotic.get(site.url()).set({ title: 'h1' }));
	assert.deepEqual(rows, [{ title: 'Hello' }]);
});

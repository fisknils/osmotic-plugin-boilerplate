// The ESM entry point, as an ES module caller sees it
import { Osmotic } from 'osmotic';
import boilerplate, { type BoilerplatePluginOptions } from '../src/index.mjs';

const options: BoilerplatePluginOptions = {};
Osmotic.plugins([boilerplate, boilerplate(), boilerplate(options)]);

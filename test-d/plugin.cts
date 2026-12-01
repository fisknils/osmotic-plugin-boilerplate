// The plugin's public API, as a CommonJS caller sees it
import { Osmotic } from 'osmotic';
import boilerplate = require('../src/index.cjs');

const options: boilerplate.BoilerplatePluginOptions = {};
Osmotic.plugins([boilerplate, boilerplate(), boilerplate(options)]);

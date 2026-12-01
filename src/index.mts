// ESM entry: re-exports the CommonJS build, so import and require share one plugin
import boilerplate from './index.cjs';

export default boilerplate;
export type { BoilerplatePluginOptions } from './types/options.js';

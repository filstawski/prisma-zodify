/**
 * Public programmatic entry point for prisma-zodify.
 *
 * Most users never touch this module — they simply configure the
 * generator in their `schema.prisma`. These exports exist so that
 * tooling (tests, custom CLIs, build pipelines) can invoke the
 * generator's internals directly.
 */
export { onGenerate, onManifest, ConfigError } from './generator.js';
export { parseConfig } from './config.js';
export { generateEnum } from './generators/enum.js';
export { generateModel } from './generators/model.js';
export { generateCreateInput, generateUpdateInput } from './generators/input.js';
export { scalarToZod } from './helpers/types.js';
export { schemaName, typeName } from './helpers/naming.js';
export type { GeneratorOptions, DecimalFormat } from './types.js';

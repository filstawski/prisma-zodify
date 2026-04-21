import type { DMMF } from '@prisma/generator-helper';
import type { GeneratorOptions } from '../types.js';
import { schemaName, typeName } from '../helpers/naming.js';

/**
 * Generate a Zod `z.enum([...])` schema for a Prisma enum.
 * Also emits an `export type` alias when `emitInferredTypes` is on.
 */
export function generateEnum(dmmfEnum: DMMF.DatamodelEnum, opts: GeneratorOptions): string {
  const name = schemaName(dmmfEnum.name, opts);
  const values = dmmfEnum.values.map((v) => `  '${v.name}'`).join(',\n');
  const schema = `export const ${name} = z.enum([\n${values},\n]);`;

  if (!opts.emitInferredTypes) return schema;
  const type = `export type ${typeName(dmmfEnum.name)} = z.infer<typeof ${name}>;`;
  return `${schema}\n${type}`;
}

import type { DMMF } from '@prisma/generator-helper';
import type { GeneratorOptions } from '../types.js';
import { schemaName, typeName } from '../helpers/naming.js';
import { scalarToZod } from '../helpers/types.js';
import { renderObjectBody } from '../helpers/writer.js';

/**
 * Generate a `*CreateInputSchema` for a model:
 *   - `@id` / `@default` fields are optional (Prisma supplies them)
 *   - `@updatedAt` fields are skipped (Prisma manages them)
 *   - nullable columns accept `null` and may be omitted
 *   - relation objects are skipped; use the scalar foreign key instead
 */
export function generateCreateInput(model: DMMF.Model, opts: GeneratorOptions): string {
  const name = schemaName(model.name, opts, 'CreateInput');
  const entries: string[] = [];

  for (const field of model.fields) {
    if (field.isUpdatedAt) continue;
    const rendered = renderCreateField(field, opts);
    if (rendered) entries.push(rendered);
  }

  const schema = `export const ${name} = z.object(${renderObjectBody(entries)});`;
  if (!opts.emitInferredTypes) return schema;
  const type = `export type ${typeName(model.name, 'CreateInput')} = z.infer<typeof ${name}>;`;
  return `${schema}\n${type}`;
}

/**
 * Generate a `*UpdateInputSchema` for a model. Every scalar and enum
 * field becomes optional so callers only send the columns they want to
 * change. Primary keys and `@updatedAt` columns are skipped.
 */
export function generateUpdateInput(model: DMMF.Model, opts: GeneratorOptions): string {
  const name = schemaName(model.name, opts, 'UpdateInput');
  const entries: string[] = [];

  for (const field of model.fields) {
    if (field.isId) continue;
    if (field.isUpdatedAt) continue;
    const rendered = renderUpdateField(field, opts);
    if (rendered) entries.push(rendered);
  }

  const schema = `export const ${name} = z.object(${renderObjectBody(entries)});`;
  if (!opts.emitInferredTypes) return schema;
  const type = `export type ${typeName(model.name, 'UpdateInput')} = z.infer<typeof ${name}>;`;
  return `${schema}\n${type}`;
}

function renderCreateField(field: DMMF.Field, opts: GeneratorOptions): string | null {
  const baseType = fieldType(field, opts);
  if (!baseType) return null;

  let expr = field.isList ? `z.array(${baseType})` : baseType;
  if (!field.isRequired) expr += '.nullable()';
  if (!field.isRequired || field.hasDefaultValue) expr += '.optional()';
  return `${field.name}: ${expr}`;
}

function renderUpdateField(field: DMMF.Field, opts: GeneratorOptions): string | null {
  const baseType = fieldType(field, opts);
  if (!baseType) return null;

  let expr = field.isList ? `z.array(${baseType})` : baseType;
  if (!field.isRequired) expr += '.nullable()';
  expr += '.optional()';
  return `${field.name}: ${expr}`;
}

function fieldType(field: DMMF.Field, opts: GeneratorOptions): string | null {
  switch (field.kind) {
    case 'scalar':
      return scalarToZod(field.type, opts);
    case 'enum':
      return schemaName(field.type, opts);
    case 'object':
    case 'unsupported':
    default:
      return null;
  }
}

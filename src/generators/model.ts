import type { DMMF } from '@prisma/generator-helper';
import type { GeneratorOptions } from '../types.js';
import { schemaName, typeName } from '../helpers/naming.js';
import { scalarToZod } from '../helpers/types.js';
import { renderObjectBody } from '../helpers/writer.js';

/**
 * Generate the base "row" schema for a Prisma model — every scalar and
 * enum field, typed as it would come back from the database. Relation
 * fields (`kind: 'object'`) are intentionally omitted; consumers should
 * compose relations on top of the base schema.
 */
export function generateModel(model: DMMF.Model, opts: GeneratorOptions): string {
  const name = schemaName(model.name, opts);
  const entries: string[] = [];

  for (const field of model.fields) {
    const rendered = renderField(field, opts);
    if (rendered) entries.push(rendered);
  }

  const schema = `export const ${name} = z.object(${renderObjectBody(entries)});`;
  if (!opts.emitInferredTypes) return schema;
  const type = `export type ${typeName(model.name)} = z.infer<typeof ${name}>;`;
  return `${schema}\n${type}`;
}

function renderField(field: DMMF.Field, opts: GeneratorOptions): string | null {
  const baseType = fieldType(field, opts);
  if (!baseType) return null;

  let expr = field.isList ? `z.array(${baseType})` : baseType;
  if (!field.isRequired) expr += '.nullable()';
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

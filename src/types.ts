/**
 * User-facing configuration for the prisma-zodify generator.
 * All values are parsed from the generator block in `schema.prisma`.
 */
export interface GeneratorOptions {
  /** Absolute path where generated files are written. */
  output: string;
  /** Use `z.coerce.date()` instead of `z.date()` for DateTime. */
  useDateCoercion: boolean;
  /** Generate `*CreateInputSchema` and `*UpdateInputSchema` in addition to base model schemas. */
  generateInputs: boolean;
  /** Module specifier used in the generated `import { z } from '...'` statement. */
  importPath: string;
  /** Prefix applied to every generated schema identifier. */
  prefix: string;
  /** Suffix applied to every generated schema identifier (default: `Schema`). */
  suffix: string;
  /** How to represent `Decimal` scalars in Zod. */
  decimalFormat: DecimalFormat;
  /** Emit `export type X = z.infer<typeof XSchema>` for every schema. */
  emitInferredTypes: boolean;
}

export type DecimalFormat = 'string' | 'number' | 'union';

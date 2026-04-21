import type { GeneratorOptions } from '../types.js';

type NameOpts = Pick<GeneratorOptions, 'prefix' | 'suffix'>;

/**
 * Build a schema identifier from a Prisma model/enum name.
 * Example: `User` → `UserSchema`, `User` + kind `CreateInput` → `UserCreateInputSchema`.
 */
export function schemaName(base: string, opts: NameOpts, kind?: string): string {
  const middle = kind ? `${base}${kind}` : base;
  return `${opts.prefix}${middle}${opts.suffix}`;
}

/**
 * Build the name of the inferred type alias for a given schema.
 * We emit a neutral alias (no prefix/suffix) so downstream code
 * reads naturally: `const user: User = UserSchema.parse(...)`.
 */
export function typeName(base: string, kind?: string): string {
  return kind ? `${base}${kind}` : base;
}

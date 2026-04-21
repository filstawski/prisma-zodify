import type { GeneratorOptions } from '../types.js';

/**
 * Map a Prisma scalar type to its Zod representation.
 * Returns `z.unknown()` for types we don't recognize, so generation
 * never fails on novel or driver-specific scalars.
 */
export function scalarToZod(type: string, opts: GeneratorOptions): string {
  switch (type) {
    case 'String':
      return 'z.string()';
    case 'Boolean':
      return 'z.boolean()';
    case 'Int':
      return 'z.number().int()';
    case 'BigInt':
      return 'z.bigint()';
    case 'Float':
      return 'z.number()';
    case 'Decimal':
      return decimalToZod(opts.decimalFormat);
    case 'DateTime':
      return opts.useDateCoercion ? 'z.coerce.date()' : 'z.date()';
    case 'Json':
      return 'z.unknown()';
    case 'Bytes':
      return 'z.instanceof(Uint8Array)';
    default:
      return 'z.unknown()';
  }
}

function decimalToZod(format: GeneratorOptions['decimalFormat']): string {
  switch (format) {
    case 'string':
      return 'z.string()';
    case 'number':
      return 'z.number()';
    case 'union':
      return 'z.union([z.number(), z.string()])';
  }
}

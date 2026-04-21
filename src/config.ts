import type { GeneratorConfig } from '@prisma/generator-helper';
import type { DecimalFormat, GeneratorOptions } from './types.js';

const DECIMAL_FORMATS: readonly DecimalFormat[] = ['string', 'number', 'union'] as const;

/**
 * Parse a Prisma {@link GeneratorConfig} into our strongly-typed
 * {@link GeneratorOptions}. Every value in the schema's generator block
 * arrives as a string, so we coerce carefully and reject obvious mistakes
 * with a helpful error message.
 */
export function parseConfig(generator: GeneratorConfig, resolvedOutput: string): GeneratorOptions {
  const raw = generator.config as Record<string, string | string[] | undefined>;

  return {
    output: resolvedOutput,
    useDateCoercion: parseBool('useDateCoercion', raw.useDateCoercion, true),
    generateInputs: parseBool('generateInputs', raw.generateInputs, true),
    emitInferredTypes: parseBool('emitInferredTypes', raw.emitInferredTypes, true),
    importPath: parseString('importPath', raw.importPath, 'zod'),
    prefix: parseString('prefix', raw.prefix, ''),
    suffix: parseString('suffix', raw.suffix, 'Schema'),
    decimalFormat: parseEnum('decimalFormat', raw.decimalFormat, DECIMAL_FORMATS, 'union'),
  };
}

function parseBool(key: string, value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === null || value === '') return fallback;
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  throw new ConfigError(`Expected "${key}" to be "true" or "false", got ${JSON.stringify(value)}`);
}

function parseString(key: string, value: unknown, fallback: string): string {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') {
    throw new ConfigError(`Expected "${key}" to be a string, got ${JSON.stringify(value)}`);
  }
  return value;
}

function parseEnum<T extends string>(
  key: string,
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    throw new ConfigError(
      `Expected "${key}" to be one of [${allowed.join(', ')}], got ${JSON.stringify(value)}`,
    );
  }
  return value as T;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(`[prisma-zodify] ${message}`);
    this.name = 'ConfigError';
  }
}

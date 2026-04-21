import { describe, expect, it } from 'vitest';

import { parseConfig } from '../src/config.js';
import { generateEnum } from '../src/generators/enum.js';
import { generateCreateInput, generateUpdateInput } from '../src/generators/input.js';
import { generateModel } from '../src/generators/model.js';
import { scalarToZod } from '../src/helpers/types.js';
import { schemaName } from '../src/helpers/naming.js';
import type { GeneratorOptions } from '../src/types.js';

import { PostModel, RoleEnum, UserModel } from './fixtures/dmmf.js';

const opts: GeneratorOptions = {
  output: '/tmp/out',
  useDateCoercion: true,
  generateInputs: true,
  emitInferredTypes: true,
  importPath: 'zod',
  prefix: '',
  suffix: 'Schema',
  decimalFormat: 'union',
};

describe('scalarToZod', () => {
  it.each([
    ['String', 'z.string()'],
    ['Int', 'z.number().int()'],
    ['BigInt', 'z.bigint()'],
    ['Float', 'z.number()'],
    ['Boolean', 'z.boolean()'],
    ['DateTime', 'z.coerce.date()'],
    ['Json', 'z.unknown()'],
    ['Bytes', 'z.instanceof(Uint8Array)'],
  ])('maps %s → %s', (prisma, zod) => {
    expect(scalarToZod(prisma, opts)).toBe(zod);
  });

  it('uses z.date() when coercion is off', () => {
    expect(scalarToZod('DateTime', { ...opts, useDateCoercion: false })).toBe('z.date()');
  });

  it('honors decimalFormat', () => {
    expect(scalarToZod('Decimal', { ...opts, decimalFormat: 'string' })).toBe('z.string()');
    expect(scalarToZod('Decimal', { ...opts, decimalFormat: 'number' })).toBe('z.number()');
    expect(scalarToZod('Decimal', { ...opts, decimalFormat: 'union' })).toBe(
      'z.union([z.number(), z.string()])',
    );
  });

  it('falls back to z.unknown() for unknown scalars', () => {
    expect(scalarToZod('Exotic', opts)).toBe('z.unknown()');
  });
});

describe('schemaName', () => {
  it('applies prefix and suffix', () => {
    expect(schemaName('User', { prefix: '', suffix: 'Schema' })).toBe('UserSchema');
    expect(schemaName('User', { prefix: 'Pz', suffix: '' })).toBe('PzUser');
    expect(schemaName('User', { prefix: '', suffix: 'Schema' }, 'CreateInput')).toBe(
      'UserCreateInputSchema',
    );
  });
});

describe('generateEnum', () => {
  it('emits z.enum with all values and an inferred type', () => {
    const out = generateEnum(RoleEnum, opts);
    expect(out).toContain("export const RoleSchema = z.enum([");
    expect(out).toContain("'USER'");
    expect(out).toContain("'ADMIN'");
    expect(out).toContain("'OWNER'");
    expect(out).toContain('export type Role = z.infer<typeof RoleSchema>;');
  });

  it('omits inferred type when disabled', () => {
    const out = generateEnum(RoleEnum, { ...opts, emitInferredTypes: false });
    expect(out).not.toContain('export type');
  });
});

describe('generateModel', () => {
  it('includes scalar and enum fields, skips relations', () => {
    const out = generateModel(UserModel, opts);
    expect(out).toContain('export const UserSchema = z.object({');
    expect(out).toContain('id: z.string()');
    expect(out).toContain('email: z.string()');
    expect(out).toContain('name: z.string().nullable()');
    expect(out).toContain('role: RoleSchema');
    expect(out).toContain('balance: z.union([z.number(), z.string()]).nullable()');
    expect(out).toContain('loginCount: z.bigint()');
    expect(out).toContain('avatar: z.instanceof(Uint8Array).nullable()');
    expect(out).toContain('metadata: z.unknown().nullable()');
    expect(out).toContain('tags: z.array(z.string())');
    expect(out).toContain('createdAt: z.coerce.date()');
    expect(out).toContain('updatedAt: z.coerce.date()');
    // relation field should be skipped
    expect(out).not.toContain('posts:');
    // includes inferred type alias
    expect(out).toContain('export type User = z.infer<typeof UserSchema>;');
  });

  it('emits scalar FK fields on models that have relations', () => {
    const out = generateModel(PostModel, opts);
    expect(out).toContain('authorId: z.string()');
    expect(out).not.toContain('author:');
  });
});

describe('generateCreateInput', () => {
  it('makes id/default/optional fields optional and skips updatedAt', () => {
    const out = generateCreateInput(UserModel, opts);
    expect(out).toContain('export const UserCreateInputSchema');
    expect(out).toContain('id: z.string().optional()');
    expect(out).toContain('email: z.string(),');
    expect(out).toContain('name: z.string().nullable().optional()');
    expect(out).toContain('role: RoleSchema.optional()');
    expect(out).toContain('createdAt: z.coerce.date().optional()');
    expect(out).not.toContain('updatedAt');
  });
});

describe('generateUpdateInput', () => {
  it('makes every field optional and skips id + updatedAt', () => {
    const out = generateUpdateInput(UserModel, opts);
    expect(out).toContain('export const UserUpdateInputSchema');
    expect(out).toContain('email: z.string().optional()');
    expect(out).toContain('name: z.string().nullable().optional()');
    expect(out).toContain('role: RoleSchema.optional()');
    expect(out).not.toContain('id:');
    expect(out).not.toContain('updatedAt');
  });
});

describe('parseConfig', () => {
  it('applies sensible defaults', () => {
    const cfg = parseConfig(
      {
        name: 'zod',
        provider: { fromEnvVar: null, value: 'prisma-zodify' },
        output: { fromEnvVar: null, value: './generated/zod' },
        config: {},
        binaryTargets: [],
        previewFeatures: [],
        isCustomOutput: true,
        sourceFilePath: '',
      } as never,
      '/abs/generated/zod',
    );
    expect(cfg.output).toBe('/abs/generated/zod');
    expect(cfg.useDateCoercion).toBe(true);
    expect(cfg.generateInputs).toBe(true);
    expect(cfg.suffix).toBe('Schema');
    expect(cfg.decimalFormat).toBe('union');
  });

  it('rejects invalid boolean values', () => {
    expect(() =>
      parseConfig(
        {
          name: 'zod',
          provider: { fromEnvVar: null, value: 'prisma-zodify' },
          output: { fromEnvVar: null, value: './x' },
          config: { useDateCoercion: 'yes' },
          binaryTargets: [],
          previewFeatures: [],
          isCustomOutput: true,
          sourceFilePath: '',
        } as never,
        '/x',
      ),
    ).toThrow(/useDateCoercion/);
  });

  it('rejects invalid decimalFormat values', () => {
    expect(() =>
      parseConfig(
        {
          name: 'zod',
          provider: { fromEnvVar: null, value: 'prisma-zodify' },
          output: { fromEnvVar: null, value: './x' },
          config: { decimalFormat: 'bigdecimal' },
          binaryTargets: [],
          previewFeatures: [],
          isCustomOutput: true,
          sourceFilePath: '',
        } as never,
        '/x',
      ),
    ).toThrow(/decimalFormat/);
  });
});

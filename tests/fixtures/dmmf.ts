import type { DMMF } from '@prisma/generator-helper';

/**
 * A hand-rolled DMMF subset that covers the field variations our generator
 * needs to handle: scalars, nullable, list, enum, relation, id + default,
 * updatedAt, bigint, decimal, bytes, json, and DateTime.
 *
 * We type it as `DMMF.Document` at the boundary; unused fields use the
 * minimal shape Prisma ships, cast where the public types diverge between
 * Prisma majors.
 */

const RoleEnum: DMMF.DatamodelEnum = {
  name: 'Role',
  values: [
    { name: 'USER', dbName: null },
    { name: 'ADMIN', dbName: null },
    { name: 'OWNER', dbName: null },
  ],
  dbName: null,
};

const UserModel: DMMF.Model = {
  name: 'User',
  dbName: null,
  fields: [
    field({ name: 'id', type: 'String', isId: true, hasDefaultValue: true }),
    field({ name: 'email', type: 'String', isUnique: true }),
    field({ name: 'name', type: 'String', isRequired: false }),
    field({ name: 'role', type: 'Role', kind: 'enum', hasDefaultValue: true }),
    field({ name: 'balance', type: 'Decimal', isRequired: false }),
    field({ name: 'loginCount', type: 'BigInt', hasDefaultValue: true }),
    field({ name: 'avatar', type: 'Bytes', isRequired: false }),
    field({ name: 'metadata', type: 'Json', isRequired: false }),
    field({ name: 'tags', type: 'String', isList: true }),
    field({ name: 'posts', type: 'Post', kind: 'object', isList: true }),
    field({ name: 'createdAt', type: 'DateTime', hasDefaultValue: true }),
    field({ name: 'updatedAt', type: 'DateTime', isUpdatedAt: true }),
  ],
  primaryKey: null,
  uniqueFields: [],
  uniqueIndexes: [],
  isGenerated: false,
};

const PostModel: DMMF.Model = {
  name: 'Post',
  dbName: null,
  fields: [
    field({ name: 'id', type: 'String', isId: true, hasDefaultValue: true }),
    field({ name: 'title', type: 'String' }),
    field({ name: 'views', type: 'Int', hasDefaultValue: true }),
    field({ name: 'authorId', type: 'String' }),
    field({ name: 'author', type: 'User', kind: 'object' }),
  ],
  primaryKey: null,
  uniqueFields: [],
  uniqueIndexes: [],
  isGenerated: false,
};

export const fixtureDmmf: DMMF.Document = {
  datamodel: {
    enums: [RoleEnum],
    models: [UserModel, PostModel],
    types: [],
    indexes: [],
  },
  schema: {
    rootQueryType: undefined,
    rootMutationType: undefined,
    inputObjectTypes: { prisma: [] },
    outputObjectTypes: { prisma: [], model: [] },
    enumTypes: { prisma: [] },
    fieldRefTypes: { prisma: [] },
  },
  mappings: {
    modelOperations: [],
    otherOperations: { read: [], write: [] },
  },
} as unknown as DMMF.Document;

export { RoleEnum, UserModel, PostModel };

// ----------------------------------------------------------------------------
// helpers
// ----------------------------------------------------------------------------

type FieldInit = {
  name: string;
  type: string;
  kind?: DMMF.FieldKind;
  isRequired?: boolean;
  isList?: boolean;
  isUnique?: boolean;
  isId?: boolean;
  isReadOnly?: boolean;
  isUpdatedAt?: boolean;
  hasDefaultValue?: boolean;
};

function field(init: FieldInit): DMMF.Field {
  return {
    name: init.name,
    kind: init.kind ?? 'scalar',
    type: init.type,
    isRequired: init.isRequired ?? true,
    isList: init.isList ?? false,
    isUnique: init.isUnique ?? false,
    isId: init.isId ?? false,
    isReadOnly: init.isReadOnly ?? false,
    hasDefaultValue: init.hasDefaultValue ?? false,
    isGenerated: false,
    isUpdatedAt: init.isUpdatedAt ?? false,
  } as DMMF.Field;
}

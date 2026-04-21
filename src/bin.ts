#!/usr/bin/env node
// `@prisma/generator-helper` is published as CommonJS, so from an ESM
// bundle we must import the default export and destructure the members
// we need — a named import would fail under Node's strict ESM→CJS interop.
import helper from '@prisma/generator-helper';
import { onGenerate, onManifest } from './generator.js';

const { generatorHandler } = helper as unknown as {
  generatorHandler: (h: { onManifest: typeof onManifest; onGenerate: typeof onGenerate }) => void;
};

generatorHandler({
  onManifest,
  onGenerate,
});

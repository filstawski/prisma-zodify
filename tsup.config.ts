import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    bin: 'src/bin.ts',
  },
  format: ['esm', 'cjs'],
  target: 'node18',
  dts: {
    entry: { index: 'src/index.ts' },
  },
  clean: true,
  sourcemap: true,
  splitting: false,
  shims: false,
  treeshake: true,
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.js',
    };
  },
});

import { defineConfig } from 'tsup'

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom', 'react-router-dom', 'framer-motion', 'recharts', '@dnd-kit/core'],
  treeshake: true,
})

import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: './',
  test: {
    include: ['tests/{unit,integration}/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['scripts/check-assets.mjs', 'src/domain/**/*.ts', 'src/app/**/*.ts'],
      thresholds: { 'src/domain/**/*.ts': { branches: 90, perFile: true } },
    },
  },
})

import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

/* Тестовая конфигурация повторяет resolve.alias из vite.config.ts,
   чтобы импорты через @services, @components и т.д. работали в тестах так же, как в сборке. */
export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    restoreMocks: true,
    unstubGlobals: true,
  },
}))

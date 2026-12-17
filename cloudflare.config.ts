import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './worker/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  accountId: '157386261ce9cc72de8b41f77551cf2c',
  worker: {
    name: 'minecraft-js-edition',
    entrypoint,
    compatibilityDate: '2026-12-17',
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*']
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true
      }
    },
    env: {
      GAME_CACHE: bindings.kv({
        id: '604d6ba7ce4140af817b0bcb06e1523a'
      }),
      AI: bindings.ai({
        dev: {
          remote: true
        }
      })
    }
  }
})

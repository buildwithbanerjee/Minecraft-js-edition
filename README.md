# Minecraft JS Edition

A browser-first voxel sandbox built with Three.js and TypeScript, configured for Cloudflare Workers and Android browsers.

## Play

The game is deployed as a Cloudflare Worker with Workers Static Assets. Once the first deployment completes, use the `workers.dev` URL shown in the Cloudflare dashboard. No app installation is required.

## Game foundation

- First-person 3D voxel world with procedural terrain generation in a Web Worker.
- Block placement and destruction.
- Collision, movement, jumping and flight mode.
- Local save/load using browser storage.
- Android touch movement, look, action buttons and block hotbar.
- Low-power renderer settings and reduced mobile pixel ratio.

## Cloudflare features

- **Workers Static Assets** serves the Vite-built game and the Worker handles API requests.
- **Workers AI** powers the AI World Architect endpoint using the free-tier-accessible `@cf/zai-org/glm-4.7-flash` model.
- **Workers KV** caches repeated world-concept responses for six hours.
- **D1 is not attached yet.** The connected Cloudflare account currently has its 10-database account limit reached. Existing databases were not reused or deleted. Cloud saves will be added after a dedicated D1 database can be provisioned.
- No R2 bucket or R2 binding is used.

### API

- `GET /api/health` reports the Worker API status.
- `POST /api/world-idea` accepts JSON `{"prompt":"A frozen pine forest with glowing caves..."}` and returns an AI-generated world concept.

The AI endpoint returns a design brief only; it does not yet alter terrain generation. Repeated prompts are cached in KV.

## Development

Requires Node.js 24.22 or later.

```sh
npm install
npm run dev
npm run lint
npm run build
npx cf dev
npx cf deploy
```

## Deployment

GitHub Pages and GitHub Actions deployment have been removed. The repository is connected directly to Cloudflare Workers through Cloudflare's Git integration. Cloudflare builds and deploys commits pushed to the configured production branch (`main`), using the settings in `cloudflare.config.ts`. No GitHub Actions workflow or `CLOUDFLARE_API_TOKEN` repository secret is required.

## Free-tier notes

The architecture uses Workers Static Assets, KV and Workers AI without an R2 dependency. Cloudflare's current Free plan includes 100,000 Worker requests per day, 100,000 KV reads per day, 1,000 KV writes per day, and 10,000 Workers AI Neurons per day. Requests served directly as static assets are free. These are daily account limits, not unlimited capacity.

## Attribution and license

This repository is a derivative/rework of [Vyse12138/minecraft-threejs](https://github.com/Vyse12138/minecraft-threejs). The original project copyright and MIT license are retained in [LICENSE](./LICENSE). This rework preserves the required MIT attribution.

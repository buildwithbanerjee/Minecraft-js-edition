# Minecraft JS Edition

A browser-first voxel sandbox built with Three.js and TypeScript. The project is being reworked around touch controls, low-end Android devices, and static hosting.

## Play

After GitHub Pages is enabled with **GitHub Actions** as the deployment source, the game will be available at:

`https://buildwithbanerjee.github.io/Minecraft-js-edition/`

No app installation or backend server is required for the single-player build.

## Current foundation

- First-person 3D voxel world.
- Procedural terrain generation in a Web Worker.
- Block placement and destruction.
- Collision, movement, jumping and flight mode.
- Local save/load using browser storage.
- Android touch movement, look, action buttons and block hotbar.
- Low-power renderer settings and reduced mobile pixel ratio.
- Relative asset paths for GitHub Pages project hosting.

## Development

```sh
npm install
npm run dev
npm run build
npm run lint
```

## Hosting

The workflow at `.github/workflows/pages.yml` builds the Vite app and deploys `dist/` to GitHub Pages on every push to `main`.

In the repository settings, set **Pages → Build and deployment → Source → GitHub Actions** once.

## Roadmap

- Mobile gameplay and performance validation on real Android devices.
- Reliable world slots, seed handling and save migration.
- Better terrain streaming, chunk visibility and memory cleanup.
- Survival systems, crafting, water and world interaction.
- Multiplayer only after a separate hosted backend is designed. GitHub Pages itself is static hosting and cannot run the Socket.IO server.

## Attribution and license

This repository is a derivative/rework of [Vyse12138/minecraft-threejs](https://github.com/Vyse12138/minecraft-threejs). The original project copyright and MIT license are retained in [LICENSE](./LICENSE). This rework preserves the required MIT attribution.

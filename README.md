Jedi Multi — Monorepo scaffold

Structure:
- packages/jedi-backend — Fastify TypeScript API
- packages/jedi-main — Vite + React + Tailwind frontend
- packages/jedi-dashboard — Vite + React + Tailwind (skeleton)
- packages/shared — shared types/utilities

Quick start:

1) Install dependencies
```
npm install -g pnpm
pnpm install
```

2) Run in dev (parallel)
```
pnpm dev
```

3) Build and run via Docker Compose
```
docker compose up --build
```

Clinic profiling:
Each package exposes npm scripts: `clinic:doctor`, `clinic:flame`, `clinic:heap`.

Notes:
- Tailwind config is shared at project root.
- No reverse proxy included; services expose ports 3001-3003 mapped to 3000 inside containers.

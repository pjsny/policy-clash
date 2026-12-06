<p align="center">
  <img src="assets/brand/policyclash.svg" width="120" alt="PolicyClash">
</p>

<h1 align="center">PolicyClash</h1>

<p align="center">An open-source research initiative applying reinforcement learning to real video games.</p>

<p align="center">
  <a href="https://discord.gg/C25VhVmVfB"><img src="https://img.shields.io/badge/Discord-join%20the%20server-FF5A1F?style=flat-square&logo=discord&logoColor=white&labelColor=0A0A0A" alt="Join the PolicyClash Discord"></a>
</p>

Beating one fixed opponent proves a policy can exploit that opponent, not that it can play. PolicyClash has policies play each other instead: same game, same seed, rated head to head.

Every game is a deterministic C rules core, so any match replays exactly. The games, arenas, and rating math are open source. Your policy stays yours.

## Layout

```
apps/web/          Cloudflare Worker (Vite + React): site, GitHub sign-in, API
packages/schema/   Match/replay JSON contracts, the TS↔Python boundary
packages/rating/   Glicko-2, pure functions
packages/ui/       Shared React components
envs/              C rules cores with thin Python adapters
runner/            Match runner, policy loading, sandboxing
infra/             D1 migrations, deploy config
docs/              Env specs and design notes
```

TypeScript owns everything user-facing and stateful; Python owns environments and match execution. They talk only over JSON defined in `packages/schema`. Same seed, env version, and policies must produce the same bytes out; nondeterminism is a bug.

## Environments

Rules cores in C (`envs/csrc/`) behind one Python interface: `reset(seed)`, `step(action_0, action_1)`, `replay()`. See [adding an env](docs/adding-an-env.md).

- [**tron-duel-v1**](docs/envs/tron-duel-v1.md): the first ladder env. Two light cycles, simultaneous moves, seeded asymmetric spawns.
- [**sap2-v1**](docs/envs/sap-v2.md): a full Super Auto Pets Arena match.
- **connect4**: the harness fixture and anchor. It ignores its seed, so it is not a ladder.

## Web app

```sh
cd apps/web
npm install
cp .dev.vars.example .dev.vars   # GitHub OAuth client secret; never committed
npm run db:migrate:local
npm run dev
```

Deploys go to policyclash.com: `npx wrangler secret put GITHUB_CLIENT_SECRET` once, then `npm run deploy`.

## Conventions

- Envs are versioned and never mutated; a rules change is a new `-v2`.
- Every match records its seed.
- Submissions are ONNX graphs with allowlisted operators; arbitrary code runs only under gVisor with no egress ([sandbox](docs/sandbox.md)).
- Brand: ink `#0A0A0A`, orange `#FF5A1F` on white. The mark is a 2x2 board with the two seats on opposite corners; source of truth is `assets/brand/policyclash.svg`.

## Fair play

PolicyClash is research in simulation. We don't support cheating in live games. Code, bots, issues, and discussion that connect a policy to a real game client or server (input automation, memory reading, packet tools) are not permitted in this repository or its community and will be removed. PolicyClash is not affiliated with or endorsed by any game publisher; game names belong to their owners.

## License

[MIT](LICENSE).

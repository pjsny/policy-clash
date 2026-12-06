import { currentUser, finishGitHubSignIn, signOut, startGitHubSignIn, type Env } from "./auth";

// Only /api/* and /auth/* reach this Worker (assets.run_worker_first in
// wrangler.jsonc); every other path is served from the static assets.
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const route = `${request.method} ${pathname}`;

    const board = request.method === "GET" && pathname.match(/^\/api\/boards\/([a-z0-9_-]+)$/);
    if (board) return liveBoard(board[1]);

    switch (route) {
      case "GET /auth/github":
        return startGitHubSignIn(request, env);
      case "GET /auth/github/callback":
        return finishGitHubSignIn(request, env);
      case "POST /auth/logout":
        return signOut(request, env);
      case "GET /api/me":
        return currentUser(request, env);
      case "GET /api/users":
        return signedUpLogins(env);
      default:
        return new Response("Not found", { status: 404 });
    }
  },
} satisfies ExportedHandler<Env>;

// bots/<dir>/leaderboard.json as committed on main. GitHub's raw CDN caches it
// for 5 minutes and Cloudflare's edge for 1 more, so a merged board shows up
// within about 6 minutes without a redeploy.
async function liveBoard(dir: string): Promise<Response> {
  const upstream = await fetch(`https://raw.githubusercontent.com/pjsny/policy-clash/main/bots/${dir}/leaderboard.json`, {
    cf: { cacheTtl: 60, cacheEverything: true },
  });
  if (!upstream.ok) return new Response("No board", { status: upstream.status === 404 ? 404 : 502 });
  return new Response(upstream.body, {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" },
  });
}

// Every GitHub login that has signed in, oldest first, for the rankings. Logins
// are public on GitHub; nothing else about an account leaves the database.
async function signedUpLogins(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare("SELECT login FROM users ORDER BY created_at").all<{ login: string }>();
  return Response.json({ logins: results.map((r) => r.login) }, { headers: { "Cache-Control": "public, max-age=60" } });
}

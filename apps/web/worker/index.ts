import { currentUser, finishGitHubSignIn, signOut, startGitHubSignIn, type Env } from "./auth";

// Only /api/* and /auth/* reach this Worker (assets.run_worker_first in
// wrangler.jsonc); every other path is served from the static assets.
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const route = `${request.method} ${pathname}`;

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

// Every GitHub login that has signed in, oldest first, for the rankings. Logins
// are public on GitHub; nothing else about an account leaves the database.
async function signedUpLogins(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare("SELECT login FROM users ORDER BY created_at").all<{ login: string }>();
  return Response.json({ logins: results.map((r) => r.login) }, { headers: { "Cache-Control": "public, max-age=60" } });
}

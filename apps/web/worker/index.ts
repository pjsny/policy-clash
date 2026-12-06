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
      default:
        return new Response("Not found", { status: 404 });
    }
  },
} satisfies ExportedHandler<Env>;

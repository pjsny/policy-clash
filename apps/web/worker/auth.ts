// GitHub sign-in (OAuth 2.0 authorization code + PKCE) and D1-backed sessions.
//
// A session token is 32 random bytes handed to the browser in an HttpOnly
// cookie. D1 stores only its SHA-256, so a leaked database cannot be replayed
// as cookies.

export interface Env {
  DB: D1Database;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
}

export type User = {
  id: string;
  login: string;
  name: string | null;
  avatar_url: string;
};

const SESSION_COOKIE = "session";
const STATE_COOKIE = "github_oauth_state";
const VERIFIER_COOKIE = "github_code_verifier";

const DAY_MS = 86_400_000;
const SESSION_TTL_MS = 30 * DAY_MS;
// A session used inside its last 15 days is pushed out to a fresh 30.
const SESSION_RENEW_MS = 15 * DAY_MS;
const OAUTH_COOKIE_MAX_AGE_S = 600;

const GITHUB_AUTH_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_USER_URL = "https://api.github.com/user";

type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
};

export async function startGitHubSignIn(request: Request, env: Env): Promise<Response> {
  const state = randomToken();
  const verifier = randomToken();
  const challenge = base64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));

  // No scope: sign-in needs only the public profile.
  const url = new URL(GITHUB_AUTH_URL);
  url.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: redirectUri(request),
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    allow_signup: "true",
  }).toString();

  const headers = new Headers({ Location: url.toString() });
  headers.append("Set-Cookie", cookie(request, STATE_COOKIE, state, OAUTH_COOKIE_MAX_AGE_S));
  headers.append("Set-Cookie", cookie(request, VERIFIER_COOKIE, verifier, OAUTH_COOKIE_MAX_AGE_S));
  return new Response(null, { status: 302, headers });
}

export async function finishGitHubSignIn(request: Request, env: Env): Promise<Response> {
  const params = new URL(request.url).searchParams;
  // The user pressed Cancel on GitHub's consent screen.
  if (params.get("error") === "access_denied") return Response.redirect(new URL("/", request.url).toString(), 302);

  const code = params.get("code");
  const state = params.get("state");
  const cookies = parseCookies(request);
  const verifier = cookies.get(VERIFIER_COOKIE);

  if (!code || !state || !verifier || state !== cookies.get(STATE_COOKIE)) {
    return new Response("Sign-in failed: invalid or expired state. Try again.", { status: 400 });
  }

  const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      code_verifier: verifier,
      redirect_uri: redirectUri(request),
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
    }),
  });
  // GitHub reports a rejected code as 200 with an `error` field, not a 4xx.
  const token = tokenResponse.ok ? await tokenResponse.json<{ access_token?: string }>() : {};
  if (!token.access_token) {
    return new Response("Sign-in failed: GitHub rejected the authorization code.", { status: 400 });
  }

  const profileResponse = await fetch(GITHUB_USER_URL, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token.access_token}`,
      "User-Agent": "policyclash-web",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!profileResponse.ok) {
    return new Response("Sign-in failed: could not read the GitHub profile.", { status: 502 });
  }
  const profile = await profileResponse.json<GitHubUser>();

  // Keyed on the numeric GitHub id: logins can be renamed, and the new login
  // overwrites the old one on the next sign-in.
  const user = await env.DB.prepare(
    `INSERT INTO users (id, github_id, login, name, avatar_url, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     ON CONFLICT (github_id) DO UPDATE SET
       login = excluded.login, name = excluded.name, avatar_url = excluded.avatar_url
     RETURNING id`,
  )
    .bind(crypto.randomUUID(), profile.id, profile.login, profile.name, profile.avatar_url, Date.now())
    .first<{ id: string }>();

  const sessionToken = randomToken();
  const expiresAt = Date.now() + SESSION_TTL_MS;
  await env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?1, ?2, ?3)")
    .bind(await sessionId(sessionToken), user!.id, expiresAt)
    .run();

  const headers = new Headers({ Location: "/" });
  headers.append("Set-Cookie", sessionCookie(request, sessionToken, expiresAt));
  headers.append("Set-Cookie", cookie(request, STATE_COOKIE, "", 0));
  headers.append("Set-Cookie", cookie(request, VERIFIER_COOKIE, "", 0));
  return new Response(null, { status: 302, headers });
}

// Returns the signed-in user, renewing the session cookie when it is used.
export async function currentUser(request: Request, env: Env): Promise<Response> {
  const token = parseCookies(request).get(SESSION_COOKIE);
  if (!token) return Response.json({ user: null });

  const id = await sessionId(token);
  const row = await env.DB.prepare(
    `SELECT s.expires_at, u.id, u.login, u.name, u.avatar_url
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ?1`,
  )
    .bind(id)
    .first<User & { expires_at: number }>();

  const now = Date.now();
  if (!row || row.expires_at <= now) {
    if (row) await env.DB.prepare("DELETE FROM sessions WHERE id = ?1").bind(id).run();
    return Response.json({ user: null }, { headers: { "Set-Cookie": cookie(request, SESSION_COOKIE, "", 0) } });
  }

  let expiresAt = row.expires_at;
  if (expiresAt - now < SESSION_RENEW_MS) {
    expiresAt = now + SESSION_TTL_MS;
    await env.DB.prepare("UPDATE sessions SET expires_at = ?1 WHERE id = ?2").bind(expiresAt, id).run();
  }

  const { expires_at: _, ...user } = row;
  return Response.json({ user }, { headers: { "Set-Cookie": sessionCookie(request, token, expiresAt) } });
}

export async function signOut(request: Request, env: Env): Promise<Response> {
  const token = parseCookies(request).get(SESSION_COOKIE);
  if (token) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?1").bind(await sessionId(token)).run();
  }
  return new Response(null, {
    status: 303,
    headers: { Location: "/", "Set-Cookie": cookie(request, SESSION_COOKIE, "", 0) },
  });
}

function redirectUri(request: Request): string {
  return `${new URL(request.url).origin}/auth/github/callback`;
}

function sessionCookie(request: Request, token: string, expiresAt: number): string {
  return cookie(request, SESSION_COOKIE, token, Math.floor((expiresAt - Date.now()) / 1000));
}

// Secure is dropped on plain-http origins (local dev), where browsers may refuse it.
function cookie(request: Request, name: string, value: string, maxAgeSeconds: number): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

function parseCookies(request: Request): Map<string, string> {
  const cookies = new Map<string, string>();
  for (const part of (request.headers.get("Cookie") ?? "").split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0) cookies.set(part.slice(0, eq).trim(), part.slice(eq + 1).trim());
  }
  return cookies;
}

async function sessionId(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken(): string {
  return base64url(crypto.getRandomValues(new Uint8Array(32)).buffer);
}

function base64url(bytes: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

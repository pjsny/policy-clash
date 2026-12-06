import { useEffect, useState } from "react";
import { Link } from "./router";

type User = {
  id: string;
  login: string;
  name: string | null;
  avatar_url: string;
};

// undefined while /api/me is in flight, null when signed out.
export function Account() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json() as Promise<{ user: User | null }>)
      .then((body) => setUser(body.user))
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return null;

  // Sign-in and sign-out are full page loads handled by the Worker, so they
  // stay plain anchors and forms rather than client-side links.
  if (user === null) return <a href="/auth/github">Sign in with GitHub</a>;

  return (
    <form className="account" method="post" action="/auth/logout">
      <Link className="competitor" href={`/u/${user.login}`} title={user.name ?? user.login}>
        <img src={user.avatar_url} alt="" width={20} height={20} />
        {user.login}
      </Link>
      <button type="submit">Sign out</button>
    </form>
  );
}

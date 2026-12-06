import { useEffect, useState } from "react";

// GitHub logins of everyone who has signed in, from /api/users. Empty until it
// loads, so pages render their leaderboard-only rankings first.
export function useSignedUpLogins(): string[] {
  const [logins, setLogins] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/users")
      .then((res) => (res.ok ? (res.json() as Promise<{ logins: string[] }>) : { logins: [] }))
      .then((body) => setLogins(body.logins))
      .catch(() => setLogins([]));
  }, []);
  return logins;
}

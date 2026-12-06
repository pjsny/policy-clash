import { ENVIRONMENTS } from "../data";
import { Link } from "../router";

export function EnvironmentList() {
  return (
    <ol className="entries">
      {ENVIRONMENTS.map((env, i) => {
        const leader = env.board?.ranked[0];
        return (
          <li key={env.id}>
            <span className="index">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <div className="entry-head">
                <Link className="entry-title" href={`/environments/${env.id}`}>
                  {env.title}
                </Link>
                <code className="entry-id">{env.id}</code>
              </div>
              <p className="entry-body">{env.summary}</p>
              <p className="entry-meta">
                {env.board && leader
                  ? `${env.board.ranked.length} ranked bots · ${env.board.matches} matches · leader ${leader.bot} at ${leader.rating}`
                  : "No leaderboard yet"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Environments() {
  return (
    <>
      <h1 className="title">Environments</h1>
      <section>
        <p>
          Real games, rebuilt as deterministic C rules cores behind one Python interface. Versioned and never
          mutated: a rules change is a new version.
        </p>
        <EnvironmentList />
      </section>
    </>
  );
}

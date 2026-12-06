import { useBoards } from "../boards";
import { competitorFor, percent } from "../data";
import { Link } from "../router";
import { MedalMark, MedalTally, TierBadge } from "../ui";

export function Profile({ login }: { login: string }) {
  const c = competitorFor(useBoards(), login);

  return (
    <>
      <p className="crumb">
        <Link href="/rankings">Rankings</Link> / {c.login}
      </p>
      <div className="profile">
        <img src={`https://github.com/${c.login}.png?size=160`} alt="" width={80} height={80} />
        <div>
          <h1 className="title">{c.login}</h1>
          <p className="profile-meta">
            <TierBadge tier={c.tier} />
            <MedalTally medals={c.medals} />
            <a href={`https://github.com/${c.login}`}>github.com/{c.login}</a>
          </p>
        </div>
      </div>

      <section>
        <h2 className="label">Entries</h2>
        {c.entries.length === 0 ? (
          <p>
            No ranked bots yet. Add one under <code>bots/</code> with <code>{c.login}</code> as its author.
          </p>
        ) : (
          <table className="board">
            <thead>
              <tr>
                <th>Environment</th>
                <th aria-label="Medal" />
                <th>Bot</th>
                <th className="num">Rank</th>
                <th className="num">Rating</th>
                <th className="num">Win rate</th>
              </tr>
            </thead>
            <tbody>
              {c.entries.map((e) => (
                <tr key={`${e.env.id}/${e.row.bot}`}>
                  <td>
                    <Link href={`/environments/${e.env.id}`}>{e.env.title}</Link>
                  </td>
                  <td>
                    <MedalMark medal={e.medal} />
                  </td>
                  <td>
                    <code className="bot">{e.row.bot}</code>
                  </td>
                  <td className="num">
                    {e.row.rank} of {e.of}
                  </td>
                  <td className="num strong">{e.row.rating}</td>
                  <td className="num">{percent(e.row.winrate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

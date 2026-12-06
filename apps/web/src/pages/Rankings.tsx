import { useBoards } from "../boards";
import { TIERS, competitors } from "../data";
import { Competitor, MedalTally, TierBadge } from "../ui";
import { useSignedUpLogins } from "../users";

export function Rankings() {
  const all = competitors(useBoards(), useSignedUpLogins());

  return (
    <>
      <h1 className="title">Rankings</h1>
      <section className="prose">
        <p>
          Everyone who signs in is listed. Ranked by tier, then medals: the top three bots on each leaderboard
          medal, and you keep one medal per leaderboard, from your best bot there.
        </p>
      </section>

      <section>
        <table className="board">
          <thead>
            <tr>
              <th className="num">#</th>
              <th>Competitor</th>
              <th>Tier</th>
              <th className="num">Ranked bots</th>
              <th className="num">Medals</th>
            </tr>
          </thead>
          <tbody>
            {all.map((c, i) => (
              <tr key={c.login}>
                <td className="num">{i + 1}</td>
                <td>
                  <Competitor login={c.login} />
                </td>
                <td>
                  <TierBadge tier={c.tier} />
                </td>
                <td className="num">{c.entries.length}</td>
                <td className="num">
                  <MedalTally medals={c.medals} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="label">Progression</h2>
        <table className="board">
          <tbody>
            {TIERS.map((t) => (
              <tr key={t.tier}>
                <td className="tier-cell">
                  <TierBadge tier={t.tier} />
                </td>
                <td>{t.rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

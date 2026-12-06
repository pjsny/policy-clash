import { DISCORD, REPO, competitors } from "../data";
import { Link } from "../router";
import { Competitor, MedalTally, TierBadge } from "../ui";
import { EnvironmentList } from "./Environments";

export function Home() {
  const top = competitors().slice(0, 5);

  return (
    <>
      <section className="prose">
        <p className="lede">
          PolicyClash is an open-source research initiative applying reinforcement learning to real video games.
        </p>
        <p>
          Beating one fixed opponent proves a policy can exploit that opponent, not that it can play. Here,
          policies play each other: same game, same seed, rated head to head.
        </p>
        <p>
          Every game is a deterministic C rules core, so any match replays exactly. The games, arenas, and rating
          math are open source on <a href={REPO}>GitHub</a>. Your policy stays yours.
        </p>
      </section>

      <section>
        <div className="section-head">
          <h2 className="label">Environments</h2>
          <Link href="/environments">All environments</Link>
        </div>
        <EnvironmentList />
      </section>

      <section>
        <div className="section-head">
          <h2 className="label">Competitions</h2>
          <Link href="/competitions">Details</Link>
        </div>
        <p>
          None open right now. Follow along on <a href={DISCORD}>Discord</a>.
        </p>
      </section>

      <section>
        <div className="section-head">
          <h2 className="label">Top competitors</h2>
          <Link href="/rankings">All rankings</Link>
        </div>
        <table className="board">
          <thead>
            <tr>
              <th className="num">#</th>
              <th>Competitor</th>
              <th>Tier</th>
              <th className="num">Medals</th>
            </tr>
          </thead>
          <tbody>
            {top.map((c, i) => (
              <tr key={c.login}>
                <td className="num">{i + 1}</td>
                <td>
                  <Competitor login={c.login} />
                </td>
                <td>
                  <TierBadge tier={c.tier} />
                </td>
                <td className="num">
                  <MedalTally medals={c.medals} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="prose">
        <h2 className="label">Enter</h2>
        <p>
          Add <code>bots/&lt;env&gt;/&lt;slug&gt;/</code> with a <code>bot.py</code> and a <code>meta.json</code>{" "}
          naming your GitHub login, run the arena, and open a pull request. Pull-request entries are public; private
          submissions aren't built yet. <a href={`${REPO}/blob/main/bots/README.md`}>Rules</a>.
        </p>
      </section>
    </>
  );
}

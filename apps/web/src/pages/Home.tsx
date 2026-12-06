import { useBoards } from "../boards";
import { DISCORD, REPO, competitors } from "../data";
import { Link } from "../router";
import { Competitor, MedalTally, TierBadge } from "../ui";
import { useSignedUpLogins } from "../users";
import { EnvironmentList } from "./Environments";

export function Home() {
  const top = competitors(useBoards(), useSignedUpLogins()).slice(0, 5);

  return (
    <>
      <section className="prose">
        <p className="lede">
          PolicyClash is an open-source research initiative applying reinforcement learning to real video games.
        </p>
        <p>
          Everything you need is in one repository: real games rebuilt as fast, deterministic simulators, an arena
          that ranks bots on your own machine, and a leaderboard to climb. Clone it, train an agent, and see where it
          lands, or bring a game we don't have yet and build its environment.
        </p>
        <p>
          Start with the <a href={REPO}>repository</a>, <a href={`${REPO}/blob/main/bots/README.md`}>writing a bot</a>
          , or <a href={`${REPO}/blob/main/docs/adding-an-env.md`}>adding an environment</a>, and bring questions to{" "}
          <a href={DISCORD}>Discord</a>.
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
          Write a bot, run the arena on your machine, and open a pull request. Your GitHub login is your profile.
          Entries made by pull request are public; private submissions aren't built yet.{" "}
          <a href={`${REPO}/blob/main/bots/README.md`}>Full rules</a>.
        </p>
      </section>
    </>
  );
}

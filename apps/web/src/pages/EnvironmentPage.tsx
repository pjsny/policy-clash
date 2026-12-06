import type { CSSProperties } from "react";
import { useBoards } from "../boards";
import { REPO, medalFor, percent, type Board, type Environment } from "../data";
import { Link } from "../router";
import { Competitor, MedalMark } from "../ui";

export function EnvironmentPage({ env }: { env: Environment }) {
  const board = useBoards()[env.id];
  return (
    <>
      <p className="crumb">
        <Link href="/environments">Environments</Link> / <code>{env.id}</code>
      </p>
      <h1 className="title">{env.title}</h1>
      <section className="prose">
        <p>
          {env.summary} <a href={env.source}>Spec and source</a>.
        </p>
      </section>

      {board ? (
        <Standings board={board} />
      ) : (
        <section className="prose">
          <h2 className="label">Leaderboard</h2>
          <p>No arena plays this environment yet, so it has no leaderboard.</p>
        </section>
      )}
    </>
  );
}

function Standings({ board }: { board: Board }) {
  const competitors = new Set(board.ranked.map((r) => r.author)).size;

  return (
    <>
      <dl className="stats">
        <div>
          <dt>Ranked bots</dt>
          <dd>{board.ranked.length}</dd>
        </div>
        <div>
          <dt>Competitors</dt>
          <dd>{competitors}</dd>
        </div>
        <div>
          <dt>Matches</dt>
          <dd>{board.matches}</dd>
        </div>
        <div>
          <dt>Last run</dt>
          <dd>{board.generated}</dd>
        </div>
      </dl>

      <section>
        <h2 className="label">Leaderboard</h2>
        <table className="board">
          <thead>
            <tr>
              <th className="num">#</th>
              <th aria-label="Medal" />
              <th>Bot</th>
              <th>Author</th>
              <th className="num">Rating</th>
              <th className="num">Win rate</th>
              <th className="num">Forfeits</th>
              <th className="num" title="Median time per action">ms/act</th>
            </tr>
          </thead>
          <tbody>
            {board.ranked.map((r) => (
              <tr key={r.bot}>
                <td className="num">{r.rank}</td>
                <td>
                  <MedalMark medal={medalFor(r.rank)} />
                </td>
                <td>
                  <code className="bot">{r.bot}</code>
                  <span className="note" title={r.notes}>
                    {r.notes}
                  </span>
                </td>
                <td>
                  <Competitor login={r.author} />
                </td>
                <td className="num strong">{r.rating}</td>
                <td className="num">{percent(r.winrate)}</td>
                <td className="num">{r.forfeits}</td>
                <td className="num">{r.median_ms.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="fine">
          {board.seeds} seeds from <code>{board.seed_base}</code>, both seatings per pair. Bradley-Terry ratings on
          the Elo scale, mean 1500; a clean sweep has no finite estimate, so each rating is a lower bound on the gap.
        </p>
      </section>

      {board.reference.length > 0 && (
        <section>
          <h2 className="label">Reference bots</h2>
          <p className="fine">
            Unranked. These break the observation-only rule on purpose, as a ceiling to measure against.
          </p>
          <table className="board">
            <thead>
              <tr>
                <th>Bot</th>
                <th>Author</th>
                <th className="num">Win rate</th>
              </tr>
            </thead>
            <tbody>
              {board.reference.map((r) => (
                <tr key={r.bot}>
                  <td>
                    <code className="bot">{r.bot}</code>
                    <span className="note" title={r.notes}>
                      {r.notes}
                    </span>
                  </td>
                  <td>
                    <Competitor login={r.author} />
                  </td>
                  <td className="num">{percent(r.winrate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <HeadToHead board={board} />

      <section className="prose">
        <h2 className="label">Enter</h2>
        <p>
          Add <code>bots/{board.env.replace(/-v\d+$/, "")}/&lt;slug&gt;/</code> with a <code>bot.py</code> and a{" "}
          <code>meta.json</code> naming your GitHub login, run the arena, and open a pull request.{" "}
          <a href={`${REPO}/blob/main/bots/README.md`}>Rules</a>.
        </p>
      </section>
    </>
  );
}

// Row bot's score against column bot, from the board's pairwise records.
function HeadToHead({ board }: { board: Board }) {
  const bots = [...board.ranked.map((r) => r.bot), ...board.reference.map((r) => r.bot)];
  const score = new Map<string, { won: number; played: number }>();
  for (const p of board.head_to_head) {
    const played = p.a_wins + p.b_wins + p.draws;
    score.set(`${p.a}|${p.b}`, { won: p.a_wins + p.draws / 2, played });
    score.set(`${p.b}|${p.a}`, { won: p.b_wins + p.draws / 2, played });
  }

  return (
    <section>
      <h2 className="label">Head to head</h2>
      <p className="fine">Row bot's share of points against the column bot.</p>
      <div className="matrix-wrap">
        <table className="matrix">
          <thead>
            <tr>
              <th />
              {bots.map((b) => (
                <th key={b}>
                  <code>{b}</code>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bots.map((row) => (
              <tr key={row}>
                <th>
                  <code>{row}</code>
                </th>
                {bots.map((col) => {
                  const s = score.get(`${row}|${col}`);
                  if (row === col || !s) return <td key={col} className="cell-empty" />;
                  const share = s.won / s.played;
                  return (
                    <td
                      key={col}
                      style={{ "--share": share } as CSSProperties}
                      title={`${s.won} of ${s.played}`}
                    >
                      {percent(share)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

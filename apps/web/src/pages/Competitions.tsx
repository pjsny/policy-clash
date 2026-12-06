import { DISCORD } from "../data";
import { Link } from "../router";

export function Competitions() {
  return (
    <>
      <h1 className="title">Competitions</h1>
      <section className="prose">
        <p>
          None are open right now. A competition is a time-boxed run on one environment with its own deadline and
          final board. Until one opens, every <Link href="/environments">environment</Link> with an arena keeps a
          standing leaderboard. Follow along on <a href={DISCORD}>Discord</a>.
        </p>
      </section>
    </>
  );
}

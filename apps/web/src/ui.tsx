import type { Medal, Tier } from "./data";
import { Link } from "./router";

export function MedalMark({ medal }: { medal: Medal | null }) {
  if (!medal) return <span className="medal medal-none" aria-hidden="true" />;
  return <span className={`medal medal-${medal}`} title={`${medal} medal`} aria-label={`${medal} medal`} />;
}

export function TierBadge({ tier }: { tier: Tier }) {
  return <span className={`tier tier-${tier.toLowerCase()}`}>{tier}</span>;
}

// GitHub serves every account's avatar at github.com/<login>.png.
export function Competitor({ login }: { login: string }) {
  return (
    <Link className="competitor" href={`/u/${login}`}>
      <img src={`https://github.com/${login}.png?size=48`} alt="" width={20} height={20} loading="lazy" />
      {login}
    </Link>
  );
}

export function MedalTally({ medals }: { medals: Record<Medal, number> }) {
  return (
    <span className="tally">
      {(["gold", "silver", "bronze"] as const).map((m) => (
        <span key={m} className="tally-item" title={`${medals[m]} ${m}`}>
          <MedalMark medal={m} />
          {medals[m]}
        </span>
      ))}
    </span>
  );
}

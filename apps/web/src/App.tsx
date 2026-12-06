import { useEffect, type ReactNode } from "react";
import logo from "../../../assets/brand/policyclash.svg";
import { Account } from "./Account";
import { DISCORD, ENVIRONMENTS, REPO } from "./data";
import { Competitions } from "./pages/Competitions";
import { EnvironmentPage } from "./pages/EnvironmentPage";
import { Environments } from "./pages/Environments";
import { Home } from "./pages/Home";
import { Profile } from "./pages/Profile";
import { Rankings } from "./pages/Rankings";
import { Link, match, usePath } from "./router";

const ORIGIN = "https://policyclash.com";
const SITE_DESCRIPTION =
  "Open-source research applying reinforcement learning to real video games: deterministic game environments, an arena that runs on your machine, and public leaderboards.";

export function App() {
  const path = usePath();
  const page = resolve(path);

  // Search engines render the app, so each route gets its own title,
  // description, and canonical URL; unknown paths ask not to be indexed.
  useEffect(() => {
    document.title = page.title ? `${page.title} · PolicyClash` : "PolicyClash: reinforcement learning on real video games";
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
    setHeadTag("link", "rel", "canonical", page.found ? `${ORIGIN}${path === "/" ? "/" : path.replace(/\/$/, "")}` : null);
    setHeadTag("meta", "name", "robots", page.found ? null : "noindex");
  }, [path, page.title, page.description, page.found]);

  return (
    <div className="page">
      <header className="masthead">
        <Link className="brand" href="/">
          <img src={logo} alt="" width={24} height={24} />
          PolicyClash
        </Link>
        <nav>
          <Link href="/environments">Environments</Link>
          <Link href="/competitions">Competitions</Link>
          <Link href="/rankings">Rankings</Link>
          <Account />
        </nav>
      </header>

      <main>
        {page.element}
      </main>

      <footer>
        <p className="disclaimer">
          <strong>Fair play.</strong> PolicyClash is research in simulation. We don't support cheating in live games,
          and code or discussion that connects a policy to a real game client or server (input automation, memory
          reading, packet tools) is not permitted here and will be removed. Not affiliated with or endorsed by any
          game publisher; game names belong to their owners.
        </p>
        <div className="footer-links">
          <a href={REPO}>GitHub</a>
          <a href={DISCORD}>Discord</a>
          <span>MIT licensed</span>
        </div>
      </footer>
    </div>
  );
}

type Page = { title: string | null; description: string; found: boolean; element: ReactNode };

function resolve(path: string): Page {
  if (path === "/") return { title: null, description: SITE_DESCRIPTION, found: true, element: <Home /> };
  if (path === "/rankings")
    return {
      title: "Rankings",
      description: "PolicyClash competitors ranked by tier and leaderboard medals.",
      found: true,
      element: <Rankings />,
    };
  if (path === "/environments")
    return {
      title: "Environments",
      description: "Real video games rebuilt as deterministic C rules cores for reinforcement learning research.",
      found: true,
      element: <Environments />,
    };
  if (path === "/competitions")
    return {
      title: "Competitions",
      description: "PolicyClash competitions: time-boxed runs on one environment. None are open right now.",
      found: true,
      element: <Competitions />,
    };

  const params = match("/environments/:id", path);
  const env = params && ENVIRONMENTS.find((e) => e.id === params.id);
  if (env) return { title: env.title, description: env.summary, found: true, element: <EnvironmentPage env={env} /> };

  const user = match("/u/:login", path);
  if (user)
    return {
      title: user.login,
      description: `${user.login}'s PolicyClash bots, medals, and tier.`,
      found: true,
      element: <Profile login={user.login} />,
    };

  return {
    title: "Not found",
    description: SITE_DESCRIPTION,
    found: false,
    element: (
      <section className="prose">
        <h1 className="title">Not found</h1>
        <p>
          Nothing lives at <code>{path}</code>. <Link href="/">Back home</Link>.
        </p>
      </section>
    ),
  };
}

// Creates, updates, or (with content null) removes a <link rel> or <meta name> tag.
function setHeadTag(tag: "link" | "meta", key: "rel" | "name", value: string, content: string | null) {
  const attr = tag === "link" ? "href" : "content";
  let el = document.head.querySelector(`${tag}[${key}="${value}"]`);
  if (content === null) return el?.remove();
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(key, value);
    document.head.append(el);
  }
  el.setAttribute(attr, content);
}

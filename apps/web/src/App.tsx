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

export function App() {
  const path = usePath();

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
        <Route path={path} />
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

function Route({ path }: { path: string }) {
  if (path === "/") return <Home />;
  if (path === "/rankings") return <Rankings />;
  if (path === "/environments") return <Environments />;
  if (path === "/competitions") return <Competitions />;

  const params = match("/environments/:id", path);
  const env = params && ENVIRONMENTS.find((e) => e.id === params.id);
  if (env) return <EnvironmentPage env={env} />;

  const user = match("/u/:login", path);
  if (user) return <Profile login={user.login} />;

  return (
    <section className="prose">
      <h1 className="title">Not found</h1>
      <p>
        Nothing lives at <code>{path}</code>. <Link href="/">Back home</Link>.
      </p>
    </section>
  );
}

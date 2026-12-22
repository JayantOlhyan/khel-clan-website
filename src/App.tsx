import { Access, Conversations, Invites, Clips } from "./club/Player";
import {
  Component,
  useLayoutEffect,
  useRef,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import {
  ChevronDown,
  Menu,
  X,
  Plus,
  Bookmark,
  House,
  Search,
  Users,
  UserRound,
  ArrowUpRight,
  ArrowUp,
} from "lucide-react";
import Region from "./club/Region";
import Home from "./club/Home";
import { Directory, Details, Editor, Manage, Missing } from "./club/Games";
import { Account, Dashboard, GroupForm, Collection } from "./club/Community";
import { pages, forms } from "./club/content";
import { Draft, Info, Blog, Admin, Operations } from "./club/Support";
import { transient, useClub } from "./club/model";
import "./club/style.css";
const menus: Record<string, Record<string, string>> = {
  Play: {
    regions: "Your region",
    "/#services": "Services",
    "/#experience": "Match day",
    games: "Find games",
    "games/create": "Host a game",
    sports: "Sports",
    venues: "Venues",
    events: "Events",
    tournaments: "Tournaments",
  },
  Community: {
    groups: "Groups",
    players: "Players",
    coaches: "Coaches",
    academies: "Academies",
    corporate: "Corporate",
    blog: "Journal",
  },
  Club: {
    dashboard: "My club",
    saved: "Saved",
    notifications: "Updates",
    settings: "Preferences",
    download: "Mobile",
    pricing: "Pricing",
  },
  Support: {
    about: "About",
    "how-it-works": "How it works",
    contact: "Contact",
    help: "Help",
    report: "Report",
    safety: "Safety",
    status: "Status",
    feedback: "Feedback",
  },
  Policies: {
    privacy: "Privacy",
    terms: "Terms",
    cookies: "Cookies",
    "refund-policy": "Refunds",
    "cancellation-policy": "Cancellations",
    "community-guidelines": "Guidelines",
    sitemap: "Sitemap",
  },
};
function Links({ compact = false }: { compact?: boolean }) {
  const entries = Object.entries(menus);
  const items = (links: Record<string, string>) =>
    Object.entries(links).map(([url, label]) => (
      <Link to={url.startsWith("/") ? url : "/" + url} key={url}>
        {label}
      </Link>
    ));
  if (compact)
    return (
      <div className="kc-folds">
        {entries.map(([title, links]) => (
          <details key={title} name="club-directory">
            <summary>
              {title}
              <Plus aria-hidden="true" />
            </summary>
            <div>{items(links)}</div>
          </details>
        ))}
      </div>
    );
  return (
    <div className="kc-links">
      {entries.map(([title, links]) => (
        <div key={title}>
          <h3>{title}</h3>
          {items(links)}
        </div>
      ))}
    </div>
  );
}
const discovery = [
  ["sports", "Sports", "Browse games by sport"],
  ["events", "Events", "See what's on locally"],
  ["tournaments", "Tournaments", "Find competitive fixtures"],
  ["players", "Players", "Meet potential teammates"],
  ["coaches", "Coaches", "Find someone to train with"],
  ["academies", "Academies", "Explore training programmes"],
];

function ServicesMenu({ closeDirectory }: { closeDirectory: () => void }) {
  const [visible, setVisible] = useState(false);
  const hoverOnly = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const location = useLocation();
  useEffect(() => {
    setVisible(false);
    return () => window.clearTimeout(timer.current);
  }, [location]);
  useEffect(() => {
    if (!visible) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setVisible(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (root.current?.contains(document.activeElement))
          trigger.current?.focus();
        setVisible(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [visible]);
  return (
    <div
      className="kc-discover"
      ref={root}
      onPointerEnter={(e) => {
        window.clearTimeout(timer.current);
        if (e.pointerType === "mouse" && !visible)
          timer.current = window.setTimeout(() => {
            hoverOnly.current = true;
            closeDirectory();
            setVisible(true);
          }, 140);
      }}
      onPointerLeave={() => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          if (!root.current?.contains(document.activeElement))
            setVisible(false);
        }, 180);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setVisible(false);
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={visible}
        aria-controls="kc-services"
        onClick={() => {
          window.clearTimeout(timer.current);
          closeDirectory();
          setVisible(!visible || hoverOnly.current);
          hoverOnly.current = false;
        }}
      >
        Services <ChevronDown aria-hidden="true" />
      </button>
      <div id="kc-services" hidden={!visible}>
        <div className="kc-options">
          <div className="kc-choice">
            {discovery.map(([path, title, detail], i) => (
              <Link key={path} to={"/" + path}>
                <span aria-hidden="true">0{i + 1}</span>
                <div>
                  {title}
                  <small>{detail}</small>
                </div>
              </Link>
            ))}
          </div>
          <Link className="kc-pickup" to="/games">
            <span>PLAY NEAR YOU</span>
            <strong>
              Find a game <ArrowUpRight aria-hidden="true" />
            </strong>
          </Link>
        </div>
        <div className="kc-more">
          <Link to="/#services">All services →</Link>
          <Link to="/how-it-works">How it works →</Link>
        </div>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <Link className="kc-logo" to="/" aria-label="KhelClan home">
      <img width="48" height="48" src="/field/crest.png" alt="" />
      <b>
        KHEL<span>CLAN</span>
      </b>
    </Link>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="kc-wrap kc-page">
        <h1>This page could not load</h1>
        <a href="/">Return home</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
const directories = [
  "groups",
  "venues",
  "sports",
  "events",
  "tournaments",
  "players",
  "coaches",
  "academies",
];
const tabs = [
  ["/", "Home", House],
  ["/games", "Games", Search],
  ["/games/create", "Host", Plus],
  ["/groups", "Groups", Users],
  ["/dashboard", "My club", UserRound],
] as const;

function MobileNav() {
  const { pathname } = useLocation();
  const active =
    pathname === "/"
      ? 0
      : /^\/games\/create\/?$/.test(pathname)
        ? 2
        : /^\/(games|play|g)(\/|$)/.test(pathname)
          ? 1
          : /^\/groups(\/|$)/.test(pathname)
            ? 3
            : /^\/(dashboard|saved|settings|notifications|profile)(\/|$)/.test(
                  pathname,
                )
              ? 4
              : -1;
  return (
    <nav className="kc-bottom" aria-label="Mobile navigation">
      <span
        aria-hidden="true"
        className="kc-current"
        style={{
          transform: "translateX(" + Math.max(active, 0) * 100 + "%)",
          opacity: active < 0 ? 0 : 1,
        }}
      />
      {tabs.map(([to, label, Icon], i) => (
        <Link key={to} to={to} aria-current={active === i ? "page" : undefined}>
          <span>
            <Icon aria-hidden="true" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
function Shell() {
  const loc = useLocation(),
    [open, setOpen] = useState(false);
  const g = useClub((s) =>
    s.games.find((m) =>
      ["/g/" + m.id, "/games/" + m.id].includes(loc.pathname),
    ),
  );
  const name = useClub((s) => s.profile.name);
  const action = useNavigationType();
  const previous = useRef(loc);
  const positions = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const old = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = old;
    };
  }, []);
  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = loc;
    const moved = last.pathname !== loc.pathname;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const main = document.getElementById("main")!;
    if (moved) {
      main.focus({ preventScroll: true });
      if (!reduce) main.classList.add("kc-moving");
    }
    const anchor =
      loc.hash.slice(1) || (loc.pathname === "/services" ? "services" : "");
    const target = anchor && document.getElementById(anchor);
    const map = positions.current;
    const saved = map.get(loc.key);
    if (action === "POP" && saved !== undefined) {
      window.scrollTo(0, saved);
    } else if (target) {
      target.scrollIntoView({
        behavior: moved || reduce || last === loc ? "instant" : "smooth",
      });
    } else if (moved) {
      window.scrollTo(0, 0);
    } else if (
      last !== loc &&
      !loc.hash &&
      !loc.search &&
      last.search === loc.search
    ) {
      window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    }
    return () => {
      map.set(loc.key, window.scrollY);
      if (map.size > 80) map.delete(map.keys().next().value!);
    };
  }, [loc, action]);
  useEffect(() => {
    const title =
      g?.title ||
      pages[loc.pathname]?.[0] ||
      forms[loc.pathname] ||
      document.querySelector("h1")?.textContent ||
      "Pickup sports";
    document.title =
      loc.pathname === "/"
        ? "KhelClan · Local sports across India"
        : title + " · KhelClan";
    document
      .querySelector("link[rel=canonical]")
      ?.setAttribute(
        "href",
        "https://khelclan.online" + (g ? "/games/" + g.id : loc.pathname),
      );
    document
      .querySelector("meta[name=description]")
      ?.setAttribute(
        "content",
        g
          ? g.sport +
              " in " +
              g.area +
              " · Sample game in the KhelClan preview."
          : pages[loc.pathname]?.[1] ||
              "Explore local pickup sports, teams and venues across India in the KhelClan preview.",
      );
  }, [loc.pathname, g]);
  return (
    <div
      className="kc"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <a className="kc-skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="kc-wrap kc-nav">
          <Logo />
          <nav aria-label="Main">
            <ServicesMenu closeDirectory={() => setOpen(false)} />
            <Link to="/regions">Regions</Link>
            {["Games", "Groups", "Venues"].map((x) => (
              <NavLink key={x} to={"/" + x.toLowerCase()}>
                {x}
              </NavLink>
            ))}
          </nav>
          <div className="kc-actions">
            <Link to="/saved" aria-label="Saved games">
              <Bookmark />
            </Link>
            <Link className="kc-btn" to="/games/create">
              <Plus />
              Host a game
            </Link>
            <Link to="/dashboard">{name || "My club"}</Link>
            <button
              className="kc-icon"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <div className="kc-menu">
            <div className="kc-wrap">
              <Link className="kc-quick" to="/games">
                Find a game <ArrowUpRight />
              </Link>
              <Links compact />
              <Links />
            </div>
          </div>
        )}
      </header>
      <div className="kc-strip">
        {transient
          ? "Storage unavailable · Changes may reset"
          : "Preview · Sample games only · No live bookings or payments"}
      </div>
      <main key={loc.pathname} id="main" tabIndex={-1}>
        <div className="kc-lanes" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <Boundary key={loc.pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="regions" element={<Region />} />
            <Route path="services" element={<Home />} />
            {[
              "games",
              "play",
              "play/:city",
              "play/:city/:sport",
              "discover",
              "search",
            ].map((path) => (
              <Route key={path} path={path} element={<Directory />} />
            ))}
            <Route path="games/create" element={<Editor />} />
            <Route path="games/:gameId/edit" element={<Editor />} />
            <Route path="games/:gameId/manage" element={<Manage />} />
            <Route path="games/:gameId" element={<Details />} />
            <Route path="g/:gameId" element={<Details />} />
            <Route path="groups/create" element={<GroupForm />} />
            {directories
              .flatMap((x) => [x, x + "/:slug"])
              .map((path) => (
                <Route key={path} path={path} element={<Collection />} />
              ))}
            {[
              "dashboard",
              "activity",
              "saved",
              "my-games",
              "my-groups",
              "feed",
              "notifications",
            ].map((path) => (
              <Route key={path} path={path} element={<Dashboard />} />
            ))}
            <Route path="messages" element={<Conversations />} />
            <Route path="invitations" element={<Invites />} />
            <Route path="dashboard/clips" element={<Clips />} />
            {[
              "login",
              "signup",
              "verify-email",
              "forgot-password",
              "reset-password",
            ].map((path) => (
              <Route key={path} path={path} element={<Access />} />
            ))}
            {["onboarding", "settings"].map((path) => (
              <Route key={path} path={path} element={<Account />} />
            ))}
            {Object.keys(forms).map((path) => (
              <Route key={path} path={path} element={<Draft />} />
            ))}
            {Object.keys(pages).map((path) => (
              <Route key={path} path={path} element={<Info />} />
            ))}
            <Route path="blog/:slug?" element={<Blog />} />
            <Route path="admin/*" element={<Admin />} />
            <Route path="preview/operations" element={<Operations />} />
            <Route
              path="sitemap"
              element={
                <section className="kc-wrap kc-page">
                  <h1>Sitemap</h1>
                  <Links />
                </section>
              }
            />
            <Route path="*" element={<Missing />} />
          </Routes>
        </Boundary>
      </main>
      <footer>
        <div className="kc-wrap">
          <div className="kc-line kc-finish">
            <Logo />
            <button
              className="kc-up"
              onClick={() => {
                document
                  .querySelector<HTMLElement>("header .kc-logo")
                  ?.focus({ preventScroll: true });
                window.scrollTo({
                  top: 0,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                });
              }}
            >
              Back to top <ArrowUp size={18} />
            </button>
          </div>
          <Links />
          <Links compact />
          <div className="kc-signoff" aria-hidden="true">
            <span>
              KHEL<b>CLAN</b>
            </span>
          </div>
          <div className="kc-line">
            <span>© 2026 KhelClan</span>
            <Link to="/preview/operations">
              Operations preview <ArrowUpRight />
            </Link>
          </div>
        </div>
      </footer>
      <MobileNav />
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Boundary>
        <Shell />
      </Boundary>
    </BrowserRouter>
  );
}

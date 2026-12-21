import { Access, Conversations, Invites, Clips } from "./club/Player";
import { Component, useEffect, useState, type ReactNode } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  Menu,
  X,
  Plus,
  Bookmark,
  House,
  Search,
  Users,
  UserRound,
  ArrowUpRight,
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
function Links() {
  return (
    <div className="kc-links">
      {Object.entries(menus).map(([title, links]) => (
        <div key={title}>
          <h3>{title}</h3>
          {Object.entries(links).map(([url, label]) => (
            <Link to={url.startsWith("/") ? url : "/" + url} key={url}>
              {label}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
function Logo() {
  return (
    <Link className="kc-logo" to="/" aria-label="KhelClan home">
      <img width="38" height="38" src="/assets/brand/logo_icon.png" alt="" />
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
function Shell() {
  const loc = useLocation(),
    [open, setOpen] = useState(false);
  const g = useClub((s) =>
    s.games.find((m) =>
      ["/g/" + m.id, "/games/" + m.id].includes(loc.pathname),
    ),
  );
  const name = useClub((s) => s.profile.name);
  useEffect(() => {
    window.scrollTo(0, 0);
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
      className={
        location.hostname.startsWith("deploy-preview-") ? "kc kc-preview" : "kc"
      }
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
          <nav>
            <Link to="/#services">Services</Link>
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
      <main id="main" tabIndex={-1}>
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
          <Logo />
          <Links />
          <div className="kc-line">
            <span>© 2026 KhelClan</span>
            <Link to="/preview/operations">
              Operations preview <ArrowUpRight />
            </Link>
          </div>
        </div>
      </footer>
      <nav className="kc-bottom" aria-label="Mobile navigation">
        {[House, Search, Plus, Users, UserRound].map((Icon, i) => (
          <NavLink
            end
            key={i}
            to={["/", "/games", "/games/create", "/groups", "/dashboard"][i]}
          >
            <Icon />
            {["Home", "Games", "Host", "Groups", "My club"][i]}
          </NavLink>
        ))}
      </nav>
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

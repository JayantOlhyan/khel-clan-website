import { fits, cityName, norm } from "./india";
import { useClock } from "./clock";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Cards, Missing, Picture } from "./Games";
import {
  epoch,
  people,
  reset,
  slug,
  sports,
  toggle,
  update,
  useClub,
  type Group,
  type State,
} from "./model";
const groupNames = [
  "Delhi Football Warriors",
  "Noida Cricket Club",
  "Hoop Dreams Delhi",
  "Smash Squad",
  "Net Set Go",
];
const areas = ["Delhi", "Noida", "Delhi", "Gurugram", "Dwarka"];
const routines = [
  "Weeknight five-a-side sessions",
  "Sunday morning practice",
  "Half-court pickup games",
  "Beginner doubles rotations",
  "Social games on Saturdays",
];
const teams: Group[] = groupNames.map((name, i) => ({
  name,
  id: slug(name),
  area: areas[i],
  sport: sports[i],
  description: routines[i],
}));
function catalogue(s: State): Record<string, Group[]> {
  const groups = [...s.groups, ...teams];
  const venues = s.games.map((g) => ({
    name: g.venue,
    id: slug(g.venue + " " + g.area) || g.id,
    area: g.area + ", " + g.city,
    sport: g.sport,
    description: g.notes,
  }));
  return {
    groups,
    venues: [...new Map(venues.map((x) => [x.id, x])).values()],
    sports: sports.map((name, i) => ({
      name,
      id: slug(name),
      area: cityName(s.place),
      sport: name,
      description: routines[i],
    })),
    players: people.map((name, i) => ({
      name,
      id: slug(name),
      sport: sports[i % 5],
      area: areas[i % 5],
      description: routines[i % 5],
    })),
    coaches: teams.map((g, i) => ({
      ...g,
      name: "Coach " + people[i],
      id: slug(people[i]),
      description: "Small group coaching · " + routines[i],
    })),
    academies: teams.map((g) => ({
      ...g,
      name: g.sport + " Academy",
      id: slug(g.sport + " Academy"),
      description: "Group training · " + g.description,
    })),
    events: teams.map((g) => ({
      ...g,
      name: g.sport + " open day",
      id: slug(g.sport + " open day"),
      description: "Try a new sport. Date and venue pending.",
    })),
    tournaments: teams.map((g) => ({
      ...g,
      name: "Khel Clan " + g.sport + " Cup",
      id: slug(g.sport + " Cup"),
      description: "Team competition · Registration has not opened.",
    })),
  };
}
export function Collection() {
  const now = useClock();
  const s = useClub(),
    [kind, id] = useLocation().pathname.slice(1).split("/"),
    [q, search] = useState(""),
    [sport, pick] = useState("");
  const data = catalogue(s)[kind] || [];
  const item = data.find((x) => x.id === id);
  if (id && !item) return <Missing />;
  const shown = data.filter(
    (x) =>
      (!sport || sport === x.sport) &&
      (kind === "sports" ||
        !s.place.city ||
        [s.place.city, s.place.locality]
          .filter(Boolean)
          .every(
            (part) =>
              x.area.split(",").some((v) => norm(v) === norm(part)) ||
              (norm(part) === "delhi" && x.area === "Dwarka"),
          )) &&
      [x.name, x.area, x.sport]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (!item)
    return (
      <section className="kc-wrap kc-page">
        <div className="kc-kicker">
          Explore · <Link to="/regions">{cityName(s.place)} ↗</Link>
        </div>
        <h1 className="capitalize">{kind}</h1>
        <div className="kc-toolbar">
          <input
            placeholder={"Search " + kind}
            aria-label={"Search " + kind}
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {kind !== "sports" && (
            <select
              value={sport}
              onChange={(e) => pick(e.target.value)}
              aria-label="Sport"
            >
              <option value="">All sports</option>
              {sports.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
          {kind === "groups" && (
            <Link className="kc-btn" to="/groups/create">
              Start a group
            </Link>
          )}
        </div>
        {!shown.length && (
          <p>
            No matching examples here.{" "}
            <Link to="/regions">Change region or prepare a request →</Link>
          </p>
        )}
        <div className="kc-grid">
          {shown.map((x) => (
            <article className="kc-card" key={x.id}>
              <Picture sport={x.sport} />
              <div className="kc-pad">
                <div className="kc-kicker">
                  {x.sport} · {x.area}
                </div>
                <h3>
                  <Link to={"/" + kind + "/" + x.id}>
                    {x.name} <ArrowUpRight />
                  </Link>
                </h3>
                <p>{x.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  const related = s.games.filter(
    (g) =>
      !g.cancelled &&
      epoch(g) > now &&
      fits(g, s.place) &&
      (kind === "venues"
        ? g.venue === item.name && item.area === g.area + ", " + g.city
        : g.sport === item.sport),
  );
  const key = kind + "/" + id,
    following = s.following.includes(key),
    blocked = s.blocked.includes(key);
  return (
    <section className="kc-wrap kc-page">
      <Link to={"/" + kind}>← All {kind}</Link>
      <div className="kc-split">
        <div>
          <div className="kc-kicker">
            {item.sport} · {item.area}
          </div>
          <h1>{item.name}</h1>
          <p>{item.description}</p>
          <div className="kc-row">
            {kind !== "sports" && !blocked && (
              <button
                className="kc-btn"
                onClick={() => update({ following: toggle(s.following, key) })}
              >
                {kind === "groups"
                  ? following
                    ? "Leave group"
                    : "Join group"
                  : following
                    ? "Unfollow"
                    : "Follow"}
              </button>
            )}
            {kind === "venues" && (
              <a
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(item.name + ", " + item.area)
                }
              >
                View map
              </a>
            )}
            {kind === "players" && (
              <>
                <button
                  className="kc-chip"
                  onClick={() =>
                    update({
                      blocked: toggle(s.blocked, key),
                      following: s.following.filter((x) => x !== key),
                    })
                  }
                >
                  {blocked ? "Unblock" : "Block"}
                </button>
                <Link to="/report">Report</Link>
              </>
            )}
            <Link to={"/games?sport=" + item.sport}>Browse {item.sport}</Link>
          </div>
        </div>
        <Picture sport={item.sport} />
      </div>
      <h2>{kind === "venues" ? "At this venue" : "Related games"}</h2>
      {related.length ? <Cards games={related} /> : <p>No upcoming games.</p>}
    </section>
  );
}
export function GroupForm() {
  const nav = useNavigate(),
    s = useClub(),
    [err, error] = useState("");
  return (
    <section className="kc-wrap kc-page kc-small">
      <h1>Start a group</h1>
      <form
        className="kc-form kc-panel"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget),
            read = (k: string) => String(data.get(k)).trim();
          const g = {
            name: read("name"),
            id: crypto.randomUUID(),
            area: read("area"),
            sport: read("sport"),
            description: read("description"),
          };
          if (!g.name || !g.area || !g.description)
            return error("Fill in all fields.");
          update({
            groups: [g, ...s.groups],
            following: [...s.following, "groups/" + g.id],
          });
          nav("/groups/" + g.id);
        }}
      >
        <label>
          Group name
          <input required name="name" maxLength={60} />
        </label>
        <label>
          Area
          <input
            required
            name="area"
            defaultValue={[s.place.locality, s.place.city]
              .filter(Boolean)
              .join(", ")}
            maxLength={100}
          />
        </label>
        <label>
          Sport
          <select name="sport">
            {sports.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          When and how you play
          <textarea required name="description" maxLength={300} />
        </label>
        <p role="alert">{err}</p>
        <button className="kc-btn">Create local group</button>
      </form>
    </section>
  );
}
export function Account() {
  const s = useClub(),
    nav = useNavigate(),
    path = useLocation().pathname;
  const [warn, ask] = useState(false),
    [error, say] = useState("");
  return (
    <section className="kc-wrap kc-page kc-small">
      <div className="kc-kicker">Device profile · No sign-in</div>
      <h1>
        {path === "/settings" ? "Your preferences" : "Set up your player"}
      </h1>
      <p>
        Choose a nickname for this browser. Accounts and password recovery are
        unavailable in preview. Use sample details only.
      </p>
      <form
        className="kc-panel kc-form"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget),
            read = (k: string) => String(data.get(k)).trim();
          if (!read("name")) return say("Enter a nickname.");
          update({
            profile: {
              name: read("name"),
              area: read("area"),
              level: read("level"),
              sport: read("sport"),
            },
            reminders: data.has("reminders"),
          });
          nav("/dashboard");
        }}
      >
        <label>
          Nickname
          <input
            name="name"
            required
            maxLength={32}
            defaultValue={s.profile.name}
          />
        </label>
        <label>
          Preferred locality
          <input name="area" maxLength={48} defaultValue={s.profile.area} />
        </label>
        <label>
          Favourite sport
          <select name="sport" defaultValue={s.profile.sport}>
            {sports.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Level
          <select name="level" defaultValue={s.profile.level}>
            {["All levels", "Beginner", "Intermediate", "Advanced"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            name="reminders"
            defaultChecked={s.reminders}
          />{" "}
          Show upcoming matches in notifications
        </label>
        <p role="alert">{error}</p>
        <button className="kc-btn">Save on this device</button>
      </form>
      <button
        className="kc-chip"
        onClick={() => {
          if (!warn) return ask(true);
          reset();
          nav("/");
        }}
      >
        {warn ? "Confirm clearing all local preview data" : "Reset preview"}
      </button>
      {warn && (
        <button className="kc-chip" onClick={() => ask(false)}>
          Keep data
        </button>
      )}
    </section>
  );
}
export function Dashboard() {
  const now = useClock();
  const s = useClub(),
    path = useLocation().pathname;
  const hosting = s.games.filter((g) => g.host === "You"),
    playing = s.games.filter(
      (g) => s.joined.includes(g.id) || s.waiting.includes(g.id),
    ),
    saved = s.games.filter((g) => s.saved.includes(g.id));
  const entries = Object.entries(catalogue(s)).flatMap(([kind, rows]) =>
    rows
      .filter((x) => s.following.includes(kind + "/" + x.id))
      .map((x) => (
        <p key={kind + x.id}>
          <Link to={"/" + kind + "/" + x.id}>{x.name}</Link> · {x.area}
        </p>
      )),
  );
  const lists: [string, typeof hosting][] = [
    ["Playing & waiting", playing],
    ["Hosting", hosting],
    ["Saved", saved],
  ];
  return (
    <section className="kc-wrap kc-page">
      <div className="kc-kicker">My club · Local preview</div>
      <h1>{s.profile.name || "Your clubhouse"}</h1>
      {!s.profile.name && (
        <Link className="kc-btn" to="/signup">
          Set up a player profile
        </Link>
      )}
      <div className="kc-row">
        {Object.entries({
          "/dashboard": "Overview",
          "/activity": "My matches",
          "/saved": "Saved",
          "/my-groups": "Following",
          "/notifications": "Updates",
          "/settings": "Preferences",
          "/messages": "Messages",
          "/invitations": "Invitations",
          "/dashboard/clips": "Clips",
        }).map(([url, title]) => (
          <Link
            className={"kc-chip " + (path === url ? "active" : "")}
            key={url}
            to={url}
          >
            {title}
          </Link>
        ))}
      </div>
      {path === "/notifications" || path === "/feed" ? (
        <>
          <h2>Updates</h2>
          {s.reminders &&
            [...playing, ...hosting]
              .filter((g) => epoch(g) > now && fits(g, s.place) && !g.cancelled)
              .map((g) => (
                <p key={g.id}>
                  <Link to={"/games/" + g.id}>{g.title}</Link> ·{" "}
                  {g.start.replace("T", " ")} IST
                </p>
              ))}
          {s.alerts.length ? (
            s.alerts.map((a, i) => <p key={i}>{a}</p>)
          ) : (
            <p>No recent activity.</p>
          )}
          <button className="kc-chip" onClick={() => update({ alerts: [] })}>
            Clear activity
          </button>
        </>
      ) : (
        <>
          {path !== "/my-groups" &&
            lists.map(
              ([name, list], i) =>
                (path === "/dashboard" ||
                  (path === "/saved" ? i === 2 : i !== 2)) && (
                  <div key={name}>
                    <h2>
                      {name} · {list.length}
                    </h2>
                    {list.length ? (
                      <Cards games={list} />
                    ) : (
                      <Link to={i === 1 ? "/games/create" : "/games"}>
                        {i === 1 ? "Host a game" : "Browse available games"} →
                      </Link>
                    )}
                  </div>
                ),
            )}
          {["/dashboard", "/my-groups"].includes(path) && (
            <>
              <h2>Following</h2>
              {entries.length ? (
                entries
              ) : (
                <Link to="/groups">Explore groups →</Link>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}

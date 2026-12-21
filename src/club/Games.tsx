import { cityName, fits } from "./india";
import { useClock } from "./clock";
import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Bookmark,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  ChevronLeft,
  Share2,
  Search,
  Users,
  LocateFixed,
} from "lucide-react";
import {
  calendar,
  day,
  epoch,
  photo,
  price,
  slug,
  spots,
  sports,
  toggle,
  update,
  useClub,
  when,
  participation,
  change,
  people,
  type Match,
} from "./model";
export function Picture({ sport }: { sport: string }) {
  return (
    <div className="kc-photo">
      <span>{sport}</span>
      <img
        loading="lazy"
        alt=""
        src={photo(sport)}
        onError={(e) => (e.currentTarget.hidden = true)}
      />
    </div>
  );
}
export function Save({ id }: { id: string }) {
  const saved = useClub((s) => s.saved);
  return (
    <button
      className="kc-icon"
      aria-label={saved.includes(id) ? "Unsave game" : "Save game"}
      aria-pressed={saved.includes(id)}
      onClick={() => update({ saved: toggle(saved, id) })}
    >
      <Bookmark size={19} fill={saved.includes(id) ? "currentColor" : "none"} />
    </button>
  );
}
export function Cards({ games }: { games: Match[] }) {
  const now = useClock();
  const s = useClub();
  return (
    <div className="kc-grid">
      {games.map((g) => (
        <article key={g.id} className="kc-card">
          <Picture sport={g.sport} />
          <Save id={g.id} />
          <div className="kc-pad">
            <div className="kc-kicker">
              {g.sport} · {g.level}
            </div>
            <h3>
              <Link to={"/games/" + g.id}>{g.title}</Link>
            </h3>
            <p>
              <CalendarDays />
              {when(g)}
            </p>
            <p>
              <MapPin />
              {g.area}, {g.city}
            </p>
            <div className="kc-line">
              <b>
                {price(g)}
                {g.fee > 0 ? " / player" : ""}
              </b>
              <span>
                {g.cancelled
                  ? "Cancelled"
                  : epoch(g) <= now
                    ? "Started"
                    : s.joined.includes(g.id)
                      ? "Joined"
                      : s.waiting.includes(g.id)
                        ? "Waitlisted"
                        : spots(g, s) > 0
                          ? spots(g, s) + " open spots"
                          : "Waitlist"}
              </span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
export function Directory() {
  const now = useClock();
  const { city, sport } = useParams();
  const [p, set] = useSearchParams();
  const state = useClub();
  const all = state.games.filter((g) => city || fits(g, state.place));
  const [geo, setGeo] = useState("");
  const [pos, locate] = useState<number[]>();
  const field = (key: string, value: string) => {
    const next = new URLSearchParams(p);
    if (value) next.set(key, value);
    else next.delete(key);
    set(next, { replace: true });
  };
  const area = p.get("area") || "";
  const term = p.get("q") || "";
  const active = sport || p.get("sport") || "";
  const date = p.get("date") || "";
  const coords: Record<string, number[]> = {
    "Hauz Khas": [28.55, 77.2],
    Saket: [28.52, 77.21],
    "Malviya Nagar": [28.53, 77.21],
    "Lajpat Nagar": [28.57, 77.24],
    "Mayur Vihar": [28.61, 77.29],
    Dwarka: [28.59, 77.05],
    "Sector 62": [28.62, 77.36],
    "Sector 45": [28.45, 77.07],
  };
  function distance(g: Match) {
    const c = coords[g.area];
    return pos && c
      ? Math.hypot(c[0] - pos[0], (c[1] - pos[1]) * 0.88)
      : Infinity;
  }
  const matches = all
    .filter(
      (g) =>
        !g.cancelled &&
        epoch(g) > now &&
        (!city || [slug(g.area), slug(g.city)].includes(city.toLowerCase())) &&
        (!area || g.area === area || g.city === area) &&
        (!active || slug(g.sport) === slug(active)) &&
        (!date || g.start.startsWith(date)) &&
        (!p.has("free") || g.fee === 0) &&
        (!p.has("open") || spots(g, state) > 0) &&
        (!p.get("level") || g.level === p.get("level")) &&
        [g.title, g.city, g.area, g.sport, g.venue]
          .join(" ")
          .toLowerCase()
          .includes(term.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        (pos ? distance(a) - distance(b) : 0) ||
        (p.get("sort") === "price" ? a.fee - b.fee : 0) ||
        epoch(a) - epoch(b),
    );
  const areas = [...new Set(all.flatMap((g) => [g.area, g.city]))].sort();
  return (
    <section className="kc-wrap kc-page">
      <div className="kc-kicker">
        Match finder · Times in IST ·{" "}
        <Link to="/regions">{city || cityName(state.place)} ↗</Link>
      </div>
      <h1>
        {sport ? sport + " games" : "Find a game"}
        {city ? " in " + city : ""}
      </h1>
      <div className="kc-toolbar">
        <label className="kc-search">
          <Search />
          <input
            aria-label="Search games"
            placeholder="Game, sport or venue"
            value={term}
            onChange={(e) => field("q", e.target.value)}
          />
        </label>
        <select
          aria-label="Locality"
          value={area}
          onChange={(e) => field("area", e.target.value)}
        >
          <option value="">All areas</option>
          {areas.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          aria-label="Match date"
          type="date"
          min={day()}
          value={date}
          onChange={(e) => field("date", e.target.value)}
        />
        <select
          aria-label="Skill level"
          value={p.get("level") || ""}
          onChange={(e) => field("level", e.target.value)}
        >
          <option value="">Any skill</option>
          {["All levels", "Beginner", "Intermediate", "Advanced"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="kc-row">
        {["", ...sports].map((x) => (
          <Link
            key={x}
            className={"kc-chip " + (slug(active) === slug(x) ? "active" : "")}
            to={
              sport
                ? "/games?" +
                  new URLSearchParams({
                    ...Object.fromEntries(p),
                    sport: x,
                    ...(city ? { q: city } : {}),
                  })
                : "?" +
                  new URLSearchParams({ ...Object.fromEntries(p), sport: x })
            }
          >
            {x || "All sports"}
          </Link>
        ))}
      </div>
      <div className="kc-row">
        {["open", "free"].map((x) => (
          <button
            key={x}
            className="kc-chip"
            aria-pressed={p.has(x)}
            onClick={() => field(x, p.has(x) ? "" : "1")}
          >
            {x === "free" ? "Free only" : "Open spots"}
          </button>
        ))}
        <button
          className="kc-chip"
          aria-pressed={!!pos}
          onClick={() => {
            if (pos) {
              locate(undefined);
              setGeo("");
              return;
            }
            if (!navigator.geolocation) {
              setGeo("Select a locality instead.");
              return;
            }
            setGeo("Locating…");
            navigator.geolocation.getCurrentPosition(
              (r) => {
                locate([r.coords.latitude, r.coords.longitude]);
                setGeo(
                  "Approximate order by area centre. Unknown areas appear last.",
                );
              },
              () => setGeo("Location unavailable. Choose an area above."),
              { timeout: 8000 },
            );
          }}
        >
          <LocateFixed />
          Near me
        </button>
        <button
          className="kc-chip"
          aria-pressed={p.has("sort")}
          onClick={() => {
            locate(undefined);
            setGeo("");
            field("sort", p.has("sort") ? "" : "price");
          }}
        >
          Lowest fee
        </button>
        <Link
          to="/games"
          onClick={() => {
            setGeo("");
            locate(undefined);
          }}
        >
          Reset filters
        </Link>
      </div>
      <p role="status">{geo}</p>
      <h2>
        {matches.length} {matches.length === 1 ? "match" : "matches"}
      </h2>
      {matches.length ? (
        <Cards games={matches} />
      ) : (
        <div className="kc-panel">
          No games match these filters.{" "}
          <Link
            to={
              "/regions?" +
              new URLSearchParams({ sport: active, ...(city ? { city } : {}) })
            }
          >
            Request a local game
          </Link>
          , <Link to="/games/create">Host one</Link> or{" "}
          <Link to="/regions">change region</Link>.
        </div>
      )}
    </section>
  );
}
export function Missing() {
  return (
    <section className="kc-wrap kc-page">
      <h1>Page unavailable</h1>
      <p>This link may have expired or belong to a different device.</p>
      <Link className="kc-btn" to="/games">
        Browse games
      </Link>
    </section>
  );
}
export function Details() {
  const now = useClock();
  const { gameId } = useParams();
  const s = useClub();
  const g = s.games.find((m) => m.id === gameId);
  const [review, show] = useState(false),
    [message, say] = useState("");

  if (!g) return <Missing />;
  const count = spots(g, s),
    mine = g.host === "You",
    joined = s.joined.includes(g.id),
    waiting = s.waiting.includes(g.id),
    started = epoch(g) <= now;
  const label = joined
    ? "Leave game"
    : waiting
      ? "Leave waitlist"
      : count
        ? "Join game"
        : "Join waitlist";
  const url = location.origin + "/g/" + g.id;
  return (
    <section className="kc-wrap kc-page">
      <div className="kc-row">
        <Link to="/games">
          <ChevronLeft />
          All games
        </Link>
        <Save id={g.id} />
        {!mine && (
          <button
            className="kc-chip"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                say("Preview link copied");
              } catch {
                say(url);
              }
            }}
          >
            <Share2 />
            Copy link
          </button>
        )}
      </div>
      <p role="status">{message}</p>
      <div className="kc-split">
        <div>
          <Picture sport={g.sport} />
          <div className="kc-kicker">
            {g.sport} · {g.level}
          </div>
          <h1>{g.title}</h1>
          <p>
            <CalendarDays />
            {when(g)} IST · {g.duration} min
          </p>
          <p>
            <MapPin />
            {g.venue}, {g.area}, {g.city}
          </p>
          <div className="kc-row">
            <a
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent([g.venue, g.area, g.city].join(", "))
              }
              target="_blank"
              rel="noreferrer"
            >
              Directions <ArrowUpRight />
            </a>
            {!g.cancelled && (
              <a
                download="khelclan-preview.ics"
                href={
                  "data:text/calendar;charset=utf-8," +
                  encodeURIComponent(calendar(g))
                }
              >
                Add to calendar
              </a>
            )}
          </div>
          {!g.cancelled && !started && (
            <a className="kc-btn kc-jump" href="#booking">
              {mine ? "Manage game" : label} · {price(g)}
            </a>
          )}
          <h2>Game notes</h2>
          <p>{g.notes || "Contact the host before play."}</p>
          {g.notice && <p>Host update · {g.notice}</p>}
          <h2>Lineup</h2>
          <p>
            <Users />
            {g.roster.length + Number(joined)} of {g.capacity} · Hosted by{" "}
            {g.host}
          </p>
          <div className="kc-row">
            {[...g.roster, ...(joined ? ["You"] : [])].map((n) => (
              <span key={n} className="kc-chip">
                {n}
              </span>
            ))}
          </div>
          <Link to="/report">Report an issue</Link>
        </div>
        <aside id="booking" className="kc-panel kc-book">
          <div className="kc-kicker">
            {g.cancelled
              ? "Cancelled"
              : started
                ? "Started"
                : count + " spots left"}
          </div>
          <h2>
            {price(g)} {g.fee > 0 ? "per player" : ""}
          </h2>
          <p>Practice only. No payment, reservation or message will be sent.</p>
          {mine ? (
            <Link className="kc-btn" to={"/games/" + g.id + "/manage"}>
              Manage game
            </Link>
          ) : (
            !g.cancelled &&
            !started &&
            (!review ? (
              <button className="kc-btn" onClick={() => show(true)}>
                {label}
              </button>
            ) : (
              <div>
                <h3>{label}?</h3>
                {!joined && !waiting && count > 0 && (
                  <>
                    <div className="kc-line">
                      One player <strong>{price(g)}</strong>
                    </div>
                    <div className="kc-line">
                      Charged today <strong>₹0</strong>
                    </div>
                    <Link to="/cancellation-policy">Cancellation terms</Link>
                  </>
                )}
                <p>
                  {g.title} · {when(g)} IST
                </p>
                <button
                  className="kc-btn"
                  onClick={() => {
                    const patch = participation(s, g);
                    if (patch) update(patch);
                    say(
                      patch
                        ? "Preview updated on this device."
                        : "This match has started.",
                    );
                    show(false);
                  }}
                >
                  Confirm preview
                </button>
                <button className="kc-chip" onClick={() => show(false)}>
                  Back
                </button>
              </div>
            ))
          )}
          {(joined || waiting) && (
            <p role="status">
              {joined ? "Joined in preview" : "On preview waitlist"} ·{" "}
              <Link to="/activity">My games</Link>
            </p>
          )}
          {joined && !g.cancelled && now > epoch(g) + 60000 * g.duration && (
            <label>
              Rate your match
              <select
                value={s.ratings[g.id] || ""}
                onChange={(e) =>
                  update({
                    ratings: { ...s.ratings, [g.id]: Number(e.target.value) },
                  })
                }
              >
                <option value="">Choose rating</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </label>
          )}
        </aside>
      </div>
    </section>
  );
}
export function Editor() {
  const { gameId } = useParams(),
    nav = useNavigate();
  const club = useClub(),
    g = club.games.find((m) => m.id === gameId);
  const [err, error] = useState("");
  if (gameId && (!g || g.host !== "You" || g.cancelled)) return <Missing />;
  return (
    <section className="kc-wrap kc-page kc-small">
      <div className="kc-kicker">Organiser · Local draft</div>
      <h1>{g ? "Edit your game" : "Host a game"}</h1>
      <p>Only visible in this browser. Enter sample information only.</p>
      <form
        className="kc-panel kc-form"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const read = (k: string) => String(f.get(k) || "").trim();
          const m: Match = {
            ...g,
            id: g?.id || crypto.randomUUID(),
            title: read("title"),
            sport: read("sport"),
            city: read("city"),
            venue: read("venue"),
            area: read("area"),
            start: read("date") + "T" + read("time"),
            duration: +read("duration"),
            fee: +read("fee"),
            capacity: +read("capacity"),
            notes: read("notes"),
            level: read("level"),
            host: "You",
            roster: g?.roster || ["You"],
          };
          if (!m.title || !m.city || !m.venue || !m.area)
            return error("Complete the title and location.");
          if (!Number.isFinite(epoch(m)) || epoch(m) <= new Date().getTime())
            return error("Choose a future time in India.");
          if (m.capacity < m.roster.length)
            return error("Capacity cannot be less than the current lineup.");
          change(m, g ? "Edited" : "Created");
          nav("/games/" + m.id + "/manage");
        }}
      >
        <label>
          Game name
          <input
            name="title"
            maxLength={70}
            required
            defaultValue={g?.title}
            placeholder="Saturday five-a-side"
          />
        </label>
        <div className="kc-pair">
          <label>
            Sport
            <select name="sport" defaultValue={g?.sport || club.profile.sport}>
              {sports.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Skill
            <select name="level" defaultValue={g?.level}>
              {["All levels", "Beginner", "Intermediate", "Advanced"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
        </div>
        <label>
          Venue
          <input name="venue" required maxLength={80} defaultValue={g?.venue} />
        </label>
        <div className="kc-pair">
          <label>
            Area
            <input
              name="area"
              maxLength={48}
              required
              defaultValue={g?.area || club.place.locality || club.profile.area}
            />
          </label>
          <label>
            City
            <input
              name="city"
              maxLength={48}
              required
              defaultValue={g?.city || club.place.city || "Delhi"}
            />
          </label>
          <label>
            Date
            <input
              type="date"
              name="date"
              min={day()}
              required
              defaultValue={g?.start.slice(0, 10) || day(1)}
            />
          </label>
          <label>
            Start time (IST)
            <input
              type="time"
              name="time"
              required
              defaultValue={g?.start.slice(11) || "18:00"}
            />
          </label>
          {(["duration", "capacity", "fee"] as const).map((key, i) => (
            <label key={key}>
              {["Duration (min)", "Players incl. host", "Fee each (₹)"][i]}
              <input
                name={key}
                type="number"
                min={[15, 2, 0][i]}
                max={[720, 100, 100000][i]}
                defaultValue={g?.[key] ?? [90, 10, 0][i]}
                required
              />
            </label>
          ))}
        </div>
        <label>
          Game notes
          <textarea name="notes" maxLength={500} defaultValue={g?.notes} />
        </label>
        <p role="alert">{err}</p>
        <button className="kc-btn">Save preview game</button>
      </form>
    </section>
  );
}
export function Manage() {
  const now = useClock();
  const { gameId } = useParams(),
    s = useClub(),
    g = s.games.find((m) => m.id === gameId);
  const [cancel, ask] = useState(false);
  if (!g || g.host !== "You") return <Missing />;
  const requests = s.requests[g.id] || [];
  const finished = g.cancelled || epoch(g) <= now;
  return (
    <section className="kc-wrap kc-page kc-small">
      <div className="kc-kicker">
        Host console · {g.cancelled ? "Cancelled" : when(g)}
      </div>
      <h1>{g.title}</h1>
      <div className="kc-row">
        <Link to={"/games/" + g.id}>View game</Link>
        {!finished && <Link to={"/games/" + g.id + "/edit"}>Edit details</Link>}
      </div>
      <h2>
        Attendance · {g.attended?.length || 0}/{g.roster.length}
      </h2>
      <div className="kc-panel">
        {g.roster.map((n) => (
          <label className="kc-line" key={n}>
            {n}
            <input
              type="checkbox"
              disabled={g.cancelled}
              checked={g.attended?.includes(n) || false}
              onChange={() =>
                change(
                  { ...g, attended: toggle(g.attended || [], n) },
                  "Updated attendance",
                )
              }
            />
          </label>
        ))}
      </div>
      {!finished && (
        <>
          <h2>Player requests</h2>
          <button
            className="kc-chip"
            disabled={
              g.roster.length >= g.capacity ||
              !people.some((n) => ![...g.roster, ...requests].includes(n))
            }
            onClick={() => {
              const person = people.find(
                (n) => ![...g.roster, ...requests].includes(n),
              );
              if (person)
                update({
                  requests: { ...s.requests, [g.id]: [...requests, person] },
                });
            }}
          >
            Add sample request
          </button>
          {requests.map((n) => (
            <div key={n} className="kc-line">
              {n}
              <button
                className="kc-chip"
                disabled={g.roster.length >= g.capacity}
                onClick={() => {
                  change({ ...g, roster: [...g.roster, n] }, "Approved " + n);
                  update({
                    requests: { ...s.requests, [g.id]: toggle(requests, n) },
                  });
                }}
              >
                Approve
              </button>
              <button
                className="kc-chip"
                onClick={() =>
                  update({
                    requests: { ...s.requests, [g.id]: toggle(requests, n) },
                  })
                }
              >
                Decline
              </button>
            </div>
          ))}
          <h2>Host update</h2>
          <form
            className="kc-form"
            onSubmit={(e) => {
              e.preventDefault();
              change(
                {
                  ...g,
                  notice: String(
                    new FormData(e.currentTarget).get("notice"),
                  ).trim(),
                },
                "Updated notice",
              );
            }}
          >
            <textarea
              aria-label="Host notice"
              name="notice"
              maxLength={300}
              defaultValue={g.notice}
            />
            <button className="kc-btn">Save local notice</button>
          </form>
          <p role="status">{s.alerts[0]}</p>
          <button
            className="kc-chip"
            onClick={() =>
              cancel
                ? change({ ...g, cancelled: true }, "Cancelled")
                : ask(true)
            }
          >
            {cancel ? "Confirm cancellation" : "Cancel game"}
          </button>
          {cancel && (
            <button className="kc-chip" onClick={() => ask(false)}>
              Keep game
            </button>
          )}
        </>
      )}
    </section>
  );
}

import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { blogPosts } from "../data/blogPosts";
import { Missing } from "./Games";
import { useClub, sports, people, when } from "./model";
import { conditions, cityName } from "./india";
import { pages, forms } from "./content";
export function Draft() {
  const place = useClub((s) => s.place);
  const path = useLocation().pathname,
    [text, set] = useState(""),
    [copied, copy] = useState(false);
  return (
    <section className="kc-wrap kc-page kc-small">
      <div className="kc-kicker">Draft only · Delivery offline</div>
      <h1>{forms[path]}</h1>
      <p role="alert">
        {path === "/report"
          ? "No report will reach a safety team. For immediate help, contact venue staff or emergency services. Do not enter personal details."
          : "You can prepare a draft here. Nothing is sent or saved to your profile."}
      </p>
      <form
        className="kc-panel kc-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const draft = [...new FormData(e.currentTarget)]
            .map(([k, v]) => k + ": " + v)
            .join("\n");
          set(draft);
          try {
            await navigator.clipboard.writeText(draft);
            copy(true);
          } catch {
            copy(false);
          }
        }}
        onChange={() => {
          set("");
          copy(false);
        }}
      >
        {path === "/corporate" ? (
          <>
            <label>
              City and area
              <input
                name="Location"
                required
                defaultValue={place.city ? cityName(place) : ""}
              />
            </label>
            <label>
              Sport or event
              <input name="Event" required />
            </label>
            <label>
              Team size
              <input type="number" min={2} name="Players" required />
            </label>
            <label>
              Preferred date
              <input type="date" name="Date" />
            </label>
          </>
        ) : (
          <label>
            Topic
            <select name="Topic">
              {(path === "/report"
                ? ["Player conduct", "Venue safety", "Harassment", "Other"]
                : ["Games", "Hosting", "Accessibility", "Other"]
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Details
          <textarea name="Details" maxLength={1500} required rows={5} />
        </label>
        <button className="kc-btn">Copy draft</button>
        {text && (
          <>
            <p role="status">
              {copied
                ? "Copied to your clipboard. Nothing sent."
                : "Select the draft below to copy manually."}
            </p>
            <textarea aria-label="Prepared draft" readOnly value={text} />
          </>
        )}
      </form>
    </section>
  );
}
export function Info() {
  const path = useLocation().pathname;
  const page = pages[path];
  if (!page) return <Missing />;
  return (
    <section className="kc-wrap kc-page kc-small">
      <div className="kc-kicker">KhelClan / Preview</div>
      <h1>{page[0]}</h1>
      <p>{page[1]}</p>
      {path === "/terms" &&
        conditions.map(([q, a, cta, url]) => (
          <section key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
            {url !== path && <Link to={url}>{cta} ↗</Link>}
          </section>
        ))}
      {path === "/about" && (
        <>
          <Link to="/#services">Explore services →</Link>
          <p>
            <Link to="/regions">Bring KhelClan to your city →</Link>
          </p>
        </>
      )}
      {path === "/how-it-works" && (
        <Link to="/#experience">Walk through match day →</Link>
      )}
      {["/faq", "/help"].includes(path) &&
        [
          ["Can I reserve a real spot?", "No. All changes are local previews."],
          [
            "Where is my lineup?",
            "Open My club and select a game to see its lineup.",
          ],
          [
            "What happens when a game fills up?",
            "You can preview joining the waitlist. No automatic promotion is active.",
          ],
          [
            "How do I clear my profile?",
            "Choose Preferences, Reset preview and confirm.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      <div className="kc-row">
        <Link className="kc-btn" to="/games">
          Browse games
        </Link>
        <Link to="/settings">Preferences</Link>
        <Link to="/report">Incident reporting</Link>
      </div>
    </section>
  );
}
export function Blog() {
  const { slug } = useParams(),
    post = blogPosts.find((x) => x.slug === slug);
  if (slug && !post) return <Missing />;
  return (
    <section className="kc-wrap kc-page kc-small">
      <Link to="/blog">KhelClan journal</Link>
      <h1>{post?.title || "Field notes"}</h1>
      {post ? (
        <>
          {post.content
            .split("\n")
            .map((line, i) =>
              line.startsWith("###") ? (
                <h2 key={i}>{line.slice(3)}</h2>
              ) : (
                <p key={i}>{line}</p>
              ),
            )}
        </>
      ) : (
        blogPosts.map((x) => (
          <article key={x.slug}>
            <h2>
              <Link to={"/blog/" + x.slug}>{x.title}</Link>
            </h2>
            <p>{x.excerpt}</p>
          </article>
        ))
      )}
    </section>
  );
}
export function Admin() {
  return (
    <section className="kc-wrap kc-page kc-small">
      <h1>403 · Admin access restricted</h1>
      <p>Administrator sign-in is offline. No private records are available.</p>
      <Link to="/">Return home</Link>
    </section>
  );
}
export function Operations() {
  const s = useClub();
  const [section, setSection] = useState("Reports"),
    [query, search] = useState(""),
    [flags, flag] = useState<Record<string, boolean>>({}),
    [history, record] = useState<string[]>([]);
  const modules: Record<string, [string, string, string][]> = {
    Reports: [
      ["Venue pin needs review", "Location · Open", "Resolve"],
      ["Duplicate match listing", "Game · Open", "Resolve"],
    ],
    Games: s.games.map((g) => [
      g.title,
      when(g) +
        " · " +
        (g.roster.length + Number(s.joined.includes(g.id))) +
        "/" +
        g.capacity +
        " players",
      "Hide",
    ]),
    Players: people.map((n) => [n, "Sample player", "Suspend"]),
    Groups: [
      ...s.groups.map((x) => x.name),
      "Delhi Football Warriors",
      "Smash Squad",
      "Net Set Go",
    ].map((n) => [n, "Group", "Hide"]),
    Venues: s.games.map((g) => [g.venue, g.area + " · " + g.city, "Review"]),
    Sports: sports.map((n) => [
      n,
      s.games.filter((g) => g.sport === n).length + " matches",
      "Hide",
    ]),
    Content: blogPosts.map((x) => [x.title, x.date, "Archive"]),
    Payments: [
      ["Sample order 01", "₹120 · Pending verification", "Flag for review"],
      ["Sample order 02", "₹180 · Refund requested", "Flag for review"],
    ],
    "Activity log": history.map((x) => [x, "This session", ""]),
  };
  const rows = modules[section];
  return (
    <section className="kc-wrap kc-page">
      <div className="kc-kicker">Sample records · Resets on exit</div>
      <h1>Operations preview</h1>
      <p>Changes affect this screen only. No production access or payments.</p>
      <div className="kc-grid">
        {[
          ["Games", s.games.length],
          [
            "Review queue",
            modules.Reports.filter(([n]) => !flags["Reports/" + n]).length,
          ],
          ["Sample players", people.length],
        ].map(([title, n]) => (
          <div key={title} className="kc-panel">
            <div className="kc-kicker">{title}</div>
            <h2>{n}</h2>
          </div>
        ))}
      </div>
      <div className="kc-row">
        {Object.keys(modules).map((m) => (
          <button
            className="kc-chip"
            aria-pressed={section === m}
            key={m}
            onClick={() => {
              setSection(m);
              search("");
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <h2>{section}</h2>
      <input
        aria-label="Search records"
        placeholder="Search records"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {!rows.some((r) =>
        r.join(" ").toLowerCase().includes(query.toLowerCase()),
      ) && <p>No records to display.</p>}
      {rows.map(([name, detail, action], i) => {
        const key = section + "/" + (section === "Reports" ? name : i);
        if (
          ![name, detail, action]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase())
        )
          return null;
        return (
          <div className="kc-line" key={key}>
            <div>
              <strong>{name}</strong>
              <p>{flags[key] ? action + " applied · Preview only" : detail}</p>
            </div>
            {action && (
              <button
                className="kc-chip"
                onClick={() => {
                  flag({ ...flags, [key]: !flags[key] });
                  record([
                    (flags[key] ? "Undid " : "") + action + " · " + name,
                    ...history,
                  ]);
                }}
              >
                {flags[key] ? "Undo" : action}
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}

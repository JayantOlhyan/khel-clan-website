import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { blogPosts } from "../data/blogPosts";
import { Missing } from "./Games";
import { useClub } from "./model";
import { pages, forms } from "./content";
export function Draft() {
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
  const [hidden, hide] = useState<string[]>([]);
  const [queue, resolve] = useState([
    "Venue pin needs review",
    "Duplicate match listing",
  ]);
  return (
    <section className="kc-wrap kc-page">
      <div className="kc-kicker">Sample records only · Resets on exit</div>
      <h1>Operations preview</h1>
      <p>
        These controls affect this screen only. Production administration is
        locked.
      </p>
      <h2>Review queue</h2>
      {queue.length ? (
        queue.map((x) => (
          <div className="kc-line" key={x}>
            {x}
            <button
              className="kc-chip"
              onClick={() => resolve(queue.filter((y) => y !== x))}
            >
              Resolve sample
            </button>
          </div>
        ))
      ) : (
        <p>Queue clear</p>
      )}
      <h2>Games · {s.games.length - hidden.length} visible</h2>
      {s.games.map((g) => (
        <div key={g.id} className="kc-line">
          {g.title} · {g.roster.length + Number(s.joined.includes(g.id))}/
          {g.capacity}
          <button
            className="kc-chip"
            onClick={() =>
              hide(
                hidden.includes(g.id)
                  ? hidden.filter((x) => x !== g.id)
                  : [...hidden, g.id],
              )
            }
          >
            {hidden.includes(g.id) ? "Restore" : "Hide"}
          </button>
        </div>
      ))}
    </section>
  );
}

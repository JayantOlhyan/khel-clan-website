import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { people, price, when, useClub, epoch } from "./model";
import { useClock } from "./clock";
export function Access() {
  const path = useLocation().pathname;
  const [method, select] = useState("Email"),
    [error, say] = useState("");
  const nav = useNavigate();
  const verify = path === "/verify-email",
    recover = path === "/forgot-password",
    reset = path === "/reset-password",
    signup = path === "/signup";
  return (
    <section className="kc-wrap kc-page kc-small">
      <div className="kc-kicker">Account walkthrough · Sample identity</div>
      <h1>
        {verify
          ? "Check your code"
          : recover
            ? "Recover access"
            : reset
              ? "Choose a new sign-in method"
              : signup
                ? "Join KhelClan"
                : "Welcome back"}
      </h1>
      <p>
        Explore the steps with a sample player. No account is created, no code
        is sent and no password is needed.
      </p>
      <form
        className="kc-panel kc-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (verify && new FormData(e.currentTarget).get("code") !== "123456")
            return say("Try the sample code 123456.");
          nav(
            verify
              ? location.search === "?recover"
                ? "/reset-password"
                : "/onboarding"
              : reset
                ? "/login"
                : recover
                  ? "/verify-email?recover"
                  : "/verify-email",
          );
        }}
      >
        {verify ? (
          <>
            <label>
              Verification code
              <input
                name="code"
                inputMode="numeric"
                autoComplete="off"
                placeholder="6 digits"
                maxLength={6}
                required
              />
            </label>
            <p>Use 123456 for this walkthrough.</p>
          </>
        ) : (
          <>
            <div className="kc-row">
              {["Email", "Mobile", "Google"].map((x) => (
                <button
                  key={x}
                  type="button"
                  className="kc-chip"
                  aria-pressed={method === x}
                  onClick={() => select(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <label>
              Sample {method} identity
              <input
                readOnly
                value={
                  method === "Mobile" ? "+91 ••••• ••000" : "player@example.com"
                }
              />
            </label>
          </>
        )}
        <p role="alert">{error}</p>
        <button className="kc-btn">
          {verify
            ? "Check sample code"
            : reset
              ? "Back to sign in"
              : "Continue preview"}
        </button>
        <div className="kc-row">
          <Link to={signup ? "/login" : "/signup"}>
            {signup ? "Sign in" : "Create a profile"}
          </Link>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
      </form>
      <Link to="/onboarding">Skip to local profile →</Link>
    </section>
  );
}
export function Conversations() {
  const s = useClub(),
    available = people.filter(
      (x) => !s.blocked.includes("players/" + x.toLowerCase()),
    );
  const [person, set] = useState(available[0]),
    [notes, save] = useState<Record<string, string[]>>({});
  if (!person)
    return (
      <section className="kc-wrap kc-page">
        <h1>Messages</h1>
        <p>No available players.</p>
      </section>
    );
  return (
    <section className="kc-wrap kc-page kc-small">
      <Link to="/dashboard">← My club</Link>
      <h1>Messages</h1>
      <p>
        This conversation is a rehearsal. Drafts disappear when you leave this
        page and never reach another player.
      </p>
      <div className="kc-panel">
        <label>
          Sample player
          <select value={person} onChange={(e) => set(e.target.value)}>
            {available.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <div role="log" aria-label="Conversation">
          <p>{person} · Which game should we try next?</p>
          {notes[person]?.map((text, i) => (
            <p className="kc-bubble" key={i}>
              You · {text}
            </p>
          ))}
        </div>
        <form
          key={person}
          className="kc-form"
          onSubmit={(e) => {
            e.preventDefault();
            const value = String(
              new FormData(e.currentTarget).get("note"),
            ).trim();
            if (value) {
              save({ ...notes, [person]: [...(notes[person] || []), value] });
              e.currentTarget.reset();
            }
          }}
        >
          <label>
            Draft reply
            <textarea name="note" required maxLength={400} />
          </label>
          <button className="kc-btn">Preview reply</button>
        </form>
      </div>
    </section>
  );
}
export function Invites() {
  const now = useClock(),
    s = useClub();
  const games = s.games.filter(
    (g) => g.host !== "You" && !g.cancelled && epoch(g) > now,
  );
  const [id, pick] = useState(games[0]?.id),
    [message, say] = useState("");
  const g = games.find((x) => x.id === id) || games[0];
  const invitation = g
    ? [
        "KhelClan sample game · No booking",
        g.title,
        when(g) + " IST",
        g.venue + ", " + g.area,
        price(g),
        location.origin + "/g/" + g.id,
      ].join("\n")
    : "";
  return (
    <section className="kc-wrap kc-page kc-small">
      <Link to="/dashboard">← My club</Link>
      <h1>Invitations</h1>
      <p>
        Copy a sample invitation. Hosted drafts are private to this browser.
      </p>
      {g ? (
        <div className="kc-panel kc-form">
          <label>
            Game
            <select
              value={g.id}
              onChange={(e) => {
                pick(e.target.value);
                say("");
              }}
            >
              {games.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
          <textarea
            aria-label="Invitation"
            readOnly
            rows={7}
            value={invitation}
          />
          <button
            className="kc-btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(invitation);
                say("Copied. No invitation sent.");
              } catch {
                say("Select the text and copy manually.");
              }
            }}
          >
            Copy invitation
          </button>
          <p role="status">{message}</p>
        </div>
      ) : (
        <p>No upcoming sample matches.</p>
      )}
    </section>
  );
}
export function Clips() {
  const [url, set] = useState("");
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return (
    <section className="kc-wrap kc-page kc-small">
      <Link to="/dashboard">← My club</Link>
      <h1>Match clips</h1>
      <p>
        Preview a clip from your device. Nothing is uploaded. Use footage you
        have permission to share.
      </p>
      <div className="kc-panel kc-form">
        <label>
          Choose a video
          <input
            type="file"
            accept="video/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              set(f ? URL.createObjectURL(f) : "");
            }}
          />
        </label>
        {url && (
          <>
            <video controls playsInline src={url} />
            <button className="kc-chip" onClick={() => set("")}>
              Close preview
            </button>
          </>
        )}
      </div>
    </section>
  );
}

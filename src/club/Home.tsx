import { useClock } from "./clock";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Plus } from "lucide-react";
import { useClub, sports, epoch, when, price, spots } from "./model";
import { Cards } from "./Games";
export default function Home() {
  const now = useClock();
  const s = useClub(),
    all = s.games
      .filter((g) => !g.cancelled && epoch(g) > now)
      .sort((a, b) => epoch(a) - epoch(b));
  const match =
    all.find((g) => g.sport === "Football" && spots(g, s) > 0) || all[0];
  const selected = all.filter(
    (g) =>
      !s.profile.area ||
      [g.city, g.area].some(
        (v) => v.toLowerCase() === s.profile.area.toLowerCase(),
      ),
  );
  return (
    <>
      <section className="kc-hero">
        <div className="kc-wrap kc-banner">
          <div>
            <div className="kc-kicker">
              Delhi NCR &nbsp; / &nbsp; Pickup sports
            </div>
            <h1>
              Find your
              <br />
              next <em>game.</em>
            </h1>
            <p>
              Pick a sport, check the lineup and see what’s happening around
              you.
            </p>
            <div className="kc-row">
              <Link className="kc-btn" to="/games">
                Find games <ArrowRight />
              </Link>
              <Link className="kc-btn alt" to="/games/create">
                <Plus /> Host a game
              </Link>
            </div>
          </div>
          <div className="kc-field">
            <svg viewBox="0 0 560 410" aria-hidden="true">
              <defs>
                <pattern
                  id="mow"
                  width="96"
                  height="410"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="48" height="410" fill="#6abc77" opacity=".075" />
                </pattern>
              </defs>
              <g transform="rotate(-12 280 205)">
                <rect width="560" height="410" rx="20" fill="#12543c" />
                <rect width="560" height="410" rx="20" fill="url(#mow)" />
                <g fill="none" stroke="#acf4b1" opacity=".46" strokeWidth="2">
                  <rect x="25" y="30" width="510" height="350" />
                  <path d="M280 30v350M25 110h87v190H25m0-140h33v91H25M535 110h-87v190h87m0-140h-33v91h33" />
                  <circle cx="280" cy="205" r="52" />
                  <path d="M112 166q36 39 0 78M448 166q-36 39 0 78" />
                </g>
                <path
                  d="M155 260 Q230 104 335 137 T513 203"
                  stroke="#d6ff40"
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray="8 8"
                />
                <path
                  d="M488 199l27 6-9-25"
                  stroke="#d6ff40"
                  strokeWidth="4"
                  fill="none"
                />
                {[
                  [58, 205],
                  [138, 125],
                  [155, 260],
                  [244, 193],
                  [335, 137],
                  [305, 302],
                  [479, 205],
                  [385, 192],
                  [361, 260],
                  [280, 90],
                  [212, 270],
                  [201, 147],
                ].map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y + 5} r="13" fill="#052e20" />
                    <circle
                      cx={x}
                      cy={y}
                      r="13"
                      stroke="#0a2f20"
                      strokeWidth="2"
                      fill={i < 6 ? "#d2fc39" : "white"}
                    />
                  </g>
                ))}
                <circle
                  cx="153"
                  cy="260"
                  r="24"
                  fill="none"
                  stroke="#d2fc39"
                  strokeWidth="2"
                />
              </g>
            </svg>
            {match && (
              <Link to={"/games/" + match.id} className="kc-ticket">
                <div>
                  <small>
                    {match.sport} / {when(match)} IST
                  </small>
                  <strong>{match.title}</strong>
                  <span>
                    {match.area} · {price(match)} · {spots(match, s)} open spots
                  </span>
                </div>
                <ArrowUpRight />
              </Link>
            )}
          </div>
        </div>
      </section>
      <section className="kc-wrap kc-page">
        <div className="kc-line">
          <h2>
            {s.profile.area && selected.length
              ? "Games in " + s.profile.area
              : "Coming up"}
          </h2>
          <Link to="/games">
            All games <ArrowRight />
          </Link>
        </div>
        <div className="kc-row">
          {sports.map((x) => (
            <Link className="kc-chip" key={x} to={"/games?sport=" + x}>
              {x}
            </Link>
          ))}
        </div>
        <Cards games={(selected.length ? selected : all).slice(0, 3)} />
        {!all.length && (
          <p>
            No upcoming games.{" "}
            <Link to="/settings">Reset the sample schedule</Link> or host a
            game.
          </p>
        )}
        <h2>Explore the community</h2>
        <div className="kc-grid">
          {[
            ["Groups", "Find regular teammates"],
            ["Venues", "Explore local courts"],
            ["Tournaments", "Browse competitions"],
          ].map(([title, copy]) => (
            <Link
              className="kc-panel"
              key={title}
              to={"/" + title.toLowerCase()}
            >
              <h3>
                {title} <ArrowUpRight />
              </h3>
              <p>{copy}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  MapPin,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import {
  useClub,
  epoch,
  photo,
  price,
  spots,
  sports,
  when,
  update,
} from "./model";
import {
  cityChoice,
  cityName,
  conditions,
  services,
  popular,
  fits,
  india,
} from "./india";
import { useClock } from "./clock";
import "./field.css";

const formats = [
  "Five a side",
  "Six overs",
  "Half court",
  "Doubles",
  "Six a side",
];
const tips = [
  "Bring turf shoes and a second shirt.",
  "Check the ball type and whether bats are provided.",
  "Check the surface and who brings the ball.",
  "Bring your racket and non-marking shoes.",
  "Ask about the court surface and rotation rules.",
];
const steps = [
  [
    "Pick a session",
    "Choose your area, sport and level. See the court, time, player count and price before committing.",
  ],
  [
    "Check the lineup",
    "Open the game sheet. A full match offers a waitlist. A waitlist entry doesn’t guarantee a place.",
  ],
  [
    "Meet the host",
    "For a live game, wait for confirmation. Check the map, kit and weather before leaving. The organiser takes attendance at the venue.",
  ],
  [
    "Keep the group going",
    "After play, reconnect with the group, rate the session and plan the next one. Ask before sharing footage.",
  ],
];
function num(i: number) {
  return String(i + 1).padStart(2, "0");
}
function ServiceList() {
  const [active, pick] = useState(0);
  return (
    <div className="fl-services">
      {services.map(([title, forWho, copy, term, cta, url], i) => (
        <div className="fl-service" key={url}>
          <button
            aria-expanded={active === i}
            aria-controls={"service-" + i}
            onClick={() => pick(active === i ? -1 : i)}
          >
            <small>{num(i)}</small>
            <span>{title}</span>
            {active === i ? <Minus /> : <Plus />}
          </button>
          <div id={"service-" + i} hidden={active !== i}>
            <small>{forWho}</small>
            <p>{copy}</p>
            <p>{term}</p>
            <div className="fl-actions">
              <Link to={url}>
                {cta} <ArrowUpRight />
              </Link>
              {i === 1 && <Link to="/players">Find players ↗</Link>}
              {i === 3 && <Link to="/regions">Offer a venue ↗</Link>}
              {i === 4 && <Link to="/academies">Explore academies ↗</Link>}
              {i === 5 && <Link to="/events">Open days ↗</Link>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
export default function Home() {
  const s = useClub(),
    now = useClock(),
    loc = useLocation();
  const [idx, pick] = useState(0),
    [step, move] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const place = s.place,
    label = cityName(place);
  const games = s.games
    .filter((g) => !g.cancelled && epoch(g) > now && fits(g, place))
    .sort((a, b) => epoch(a) - epoch(b));
  const featured = games.find((g) => spots(g, s) > 0) || games[0];
  const sport = sports[idx];
  const selected = games.filter((g) => g.sport === sport);
  const gameLink = place.city && !games.length ? "/regions" : "/games";
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const sections = root.querySelectorAll("[data-enter]");
    if (
      "IntersectionObserver" in window &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((x) => {
            if (x.isIntersecting) {
              x.target.classList.add("fl-in");
              observer.unobserve(x.target);
            }
          }),
        { rootMargin: "0px 0px -4% 0px" },
      );
      sections.forEach((el) => {
        el.classList.add("fl-watch");
        observer.observe(el);
      });
      return () => observer.disconnect();
    }
  }, []);
  useEffect(() => {
    const id = loc.hash.slice(1) || loc.pathname.slice(1);
    if (id)
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView(),
      );
  }, [loc]);
  return (
    <div className="fl" ref={ref}>
      <section className="fl-hero">
        <img fetchPriority="high" alt="" src="/field/kickoff.jpg" />
        <div className="kc-wrap">
          <Link className="fl-place" to="/regions">
            <MapPin /> {place.city ? label : "All India"} <ChevronRight />
          </Link>
          <h1>
            One more
            <br />
            <em>player?</em>
          </h1>
          <p>
            Join a game on your own, find a regular group or fill the last spot
            on your team.
          </p>
          <div className="fl-actions">
            <Link className="kc-btn" to={gameLink}>
              {games.length ? "Find a game" : "Request a game"} <ArrowRight />
            </Link>
            <Link className="kc-btn alt" to="/games/create">
              <Plus /> Host a game
            </Link>
          </div>
          <div className="fl-base">
            <a href="#regions">
              <ArrowDown /> Explore KhelClan
            </a>
            <small>Football &nbsp; / &nbsp; After dark</small>
          </div>
        </div>
      </section>
      <div className="fl-index">
        <nav aria-label="On this page" className="kc-wrap">
          {Object.entries({
            regions: "Your city",
            fixtures: "Games",
            services: "Services",
            experience: "Match day",
            hosts: "Hosting",
            rules: "Terms",
          }).map(([id, t]) => (
            <a key={id} href={"#" + id}>
              {t}
            </a>
          ))}
        </nav>
      </div>
      <section id="regions" className="kc-wrap fl-section fl-split">
        <div data-enter>
          <small>01 / Across India</small>
          <h2>
            Play where
            <br />
            you <em>live.</em>
          </h2>
          <p>
            From a neighbourhood court to a new town, a game starts when enough
            people want to play at the same time. Choose your city to see what’s
            on the board.
          </p>
          <Link className="fl-link" to="/regions">
            Choose any city or town <ArrowUpRight />
          </Link>
        </div>
        <div className="fl-towns" data-enter>
          <small>Local editions · Select a city</small>
          <div>
            {popular.map((c) => (
              <button
                key={c}
                aria-pressed={place.city === c && !place.locality}
                onClick={() => update({ place: cityChoice(c) })}
              >
                {c}
                <ArrowUpRight />
              </button>
            ))}
          </div>
          <div className="fl-status" role="status">
            <span>
              {label} ·{" "}
              {games.length
                ? games.length + " sample games"
                : "No sample games yet"}
            </span>
            <button onClick={() => update({ place: india })}>All India</button>
          </div>
          {!games.length && (
            <Link className="fl-link" to="/regions">
              Prepare a local request <ArrowRight />
            </Link>
          )}
        </div>
      </section>
      <section id="fixtures" className="fl-dark">
        <div className="kc-wrap fl-section">
          <small>02 / Sample schedule · IST</small>
          <div className="fl-head">
            <h2 data-enter>
              Up next <em>in {label}.</em>
            </h2>
            <Link to={gameLink}>
              {games.length ? "All games" : "Request a game"} <ArrowUpRight />
            </Link>
          </div>
          {games.length ? (
            games.slice(0, 4).map((g) => (
              <Link key={g.id} className="fl-fixture" to={"/games/" + g.id}>
                <time>{when(g)}</time>
                <div>
                  <h3>{g.title}</h3>
                  <span>
                    {g.venue} · {g.area}
                  </span>
                </div>
                <span>
                  {spots(g, s) ? spots(g, s) + " spots" : "Waitlist"} ·{" "}
                  {price(g)}
                </span>
                <ArrowUpRight />
              </Link>
            ))
          ) : (
            <div className="fl-empty">
              <h3>Help start the first game.</h3>
              <p>
                Which sport, which neighbourhood and what time? Save a request
                and share it with other players. It takes a host and a confirmed
                venue to open a game.
              </p>
              <Link className="kc-btn" to="/regions">
                Build your request <ArrowRight />
              </Link>
            </div>
          )}
        </div>
      </section>
      <section className="fl-sports" id="formats">
        <img
          key={sport}
          loading="lazy"
          src={sport === "Football" ? "/field/kickoff.jpg" : photo(sport, 1500)}
          alt=""
          onError={(e) => (e.currentTarget.hidden = true)}
        />
        <div className="kc-wrap fl-section">
          <small>03 / Choose your sport</small>
          <div className="fl-switch">
            {sports.map((x, i) => (
              <button key={x} aria-pressed={idx === i} onClick={() => pick(i)}>
                {x}
              </button>
            ))}
          </div>
          <div className="fl-sportcopy" key={idx}>
            <small>{num(idx)} / 05 &nbsp; · &nbsp; Sample format</small>
            <h2>{sport}</h2>
            <h3>{formats[idx]}</h3>
            <p>{tips[idx]}</p>
            <Link
              className="kc-btn"
              to={
                selected.length
                  ? "/games?sport=" + sport
                  : "/regions?sport=" + sport
              }
            >
              {selected.length
                ? "Browse " + sport.toLowerCase()
                : "Request " + sport.toLowerCase()}{" "}
              <ArrowRight />
            </Link>
          </div>
          <div className="fl-arrows">
            <button
              aria-label="Previous sport"
              onClick={() => pick((idx + 4) % 5)}
            >
              <ChevronLeft />
            </button>
            <button aria-label="Next sport" onClick={() => pick((idx + 1) % 5)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      </section>
      <section id="services" className="kc-wrap fl-section fl-split">
        <div className="fl-stay" data-enter>
          <small>04 / Services</small>
          <h2>
            More ways
            <br />
            to <em>play.</em>
          </h2>
          <p>
            From a single place in a game to a full sports day. Explore what’s
            included and what needs to be agreed with the host.
          </p>
          <Link to="/regions" className="fl-link">
            Check your area <ArrowRight />
          </Link>
        </div>
        <ServiceList />
      </section>
      <section className="fl-lime" id="experience">
        <div className="kc-wrap fl-section fl-split">
          <div>
            <small>05 / The player experience</small>
            <h2 data-enter>Match day.</h2>
            {steps.map(([heading, copy], i) => (
              <div className="fl-step" key={heading}>
                <button aria-expanded={step === i} onClick={() => move(i)}>
                  <small>{num(i)}</small>
                  {heading}
                  <ChevronRight />
                </button>
                {step === i && <p>{copy}</p>}
              </div>
            ))}
          </div>
          <div className="fl-stub" data-enter>
            <small>KhelClan / Sample pass</small>
            <div key={step}>
              <h3>{featured?.title || "Your first game"}</h3>
              <p>{featured ? when(featured) + " IST" : label}</p>
              {step === 0 ? (
                <>
                  <strong>{featured ? price(featured) : "TBC"}</strong>
                  <p>
                    {featured
                      ? "Per player · " + featured.duration + " minutes"
                      : "Waiting for a locally confirmed fee."}
                  </p>
                </>
              ) : step === 1 ? (
                <>
                  <strong>{featured ? spots(featured, s) : "—"}</strong>
                  <p>Open places · Sample roster</p>
                </>
              ) : step === 2 ? (
                <>
                  <strong>{featured?.venue || "TBC"}</strong>
                  <p>{featured?.area || label} · No live check-in</p>
                </>
              ) : (
                <>
                  <strong>Play again?</strong>
                  <p>Follow a group to keep in touch.</p>
                </>
              )}
            </div>
            <div className="fl-tear">
              <Link
                to={
                  step === 3
                    ? "/groups"
                    : featured
                      ? "/games/" + featured.id
                      : "/regions"
                }
              >
                {step === 3
                  ? "Find a group"
                  : featured
                    ? "See sample game"
                    : "Request a session"}{" "}
                <ArrowUpRight />
              </Link>
              <small>Preview only</small>
            </div>
          </div>
        </div>
      </section>
      <section className="fl-story">
        <img
          src="/field/courtside.jpg"
          loading="lazy"
          alt="Players laughing on the steps beside a basketball court"
        />
        <div className="kc-wrap" data-enter>
          <small>06 / Community</small>
          <h2>
            See you
            <br />
            next <em>Sunday?</em>
          </h2>
          <p>
            One game breaks the ice. A regular group gives you a reason to come
            back.
          </p>
          <div className="fl-actions">
            <Link className="kc-btn" to="/groups">
              Meet the groups <ArrowRight />
            </Link>
            <Link to="/groups/create">Start a group ↗</Link>
          </div>
        </div>
      </section>
      <section id="hosts" className="kc-wrap fl-section fl-split">
        <div data-enter>
          <small>07 / For organisers</small>
          <h2>
            Your game.
            <br />
            <em>Your call.</em>
          </h2>
          <p>
            Decide who can join, set the fee and share a clear meeting point.
            Keep requests, attendance and last-minute changes on the same game
            sheet.
          </p>
          <Link className="kc-btn" to="/games/create">
            Try the host tools <ArrowUpRight />
          </Link>
        </div>
        <div className="fl-board" data-enter>
          <small>Host’s notebook / Before kickoff</small>
          {[
            "Confirm the court and equipment",
            "Set the player limit and price",
            "Approve the lineup",
            "Share updates and take attendance",
          ].map((x, i) => (
            <div key={x}>
              <small>{num(i)}</small>
              {x}
            </div>
          ))}
          <Link to="/regions">
            Have a venue to offer? <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="fl-event">
        <div className="kc-wrap fl-section">
          <small>08 / Teams & companies</small>
          <h2 data-enter>
            Bring the whole <em>office.</em>
          </h2>
          <p>
            Planning a friendly match or a multi-team competition? Start with
            your headcount, date, sport and preferred area. Venue hire,
            officials and equipment depend on the brief.
          </p>
          <div className="fl-actions">
            <Link className="kc-btn" to="/corporate">
              Plan a sports day <ArrowRight />
            </Link>
            <Link to="/tournaments">Explore tournaments ↗</Link>
          </div>
        </div>
      </section>
      <section className="kc-wrap fl-section fl-split" id="rules">
        <div className="fl-stay" data-enter>
          <small>09 / Playing terms</small>
          <h2>
            Before you
            <br />
            <em>commit.</em>
          </h2>
          <p>
            Read the terms for the specific game before paying. These are
            preview rules. No bookings, charges or refunds are live.
          </p>
          <Link className="fl-link" to="/terms">
            All preview terms <ArrowUpRight />
          </Link>
        </div>
        <div>
          {conditions.map(([q, a, cta, url]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
              <Link className="fl-link" to={url}>
                {cta} ↗
              </Link>
            </details>
          ))}
        </div>
      </section>
      <section className="fl-close">
        <div className="kc-wrap fl-section">
          <small>10 / Your move</small>
          <h2 data-enter>
            {place.city ? label + ", ready?" : "Where next, India?"}
          </h2>
          <p>
            Tell your local group what you want to play and when. The next match
            starts with a time everyone can make.
          </p>
          <Link className="kc-btn" to="/regions">
            Build a local request <ArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

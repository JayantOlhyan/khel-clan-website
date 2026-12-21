import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MapPin, ArrowRight, Copy } from "lucide-react";
import {
  cityChoice,
  cityName,
  states,
  india,
  popular,
  fits,
  norm,
} from "./india";
import { sports, update, useClub, epoch, transient } from "./model";
import { useClock } from "./clock";
import { Cards } from "./Games";
export default function Region() {
  const s = useClub(),
    now = useClock();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [place, setPlace] = useState(() =>
    params.get("city") ? cityChoice(params.get("city")!) : s.place,
  );
  const [sport, choose] = useState(
    sports.find((x) => norm(x) === norm(params.get("sport") || "")) ||
      s.profile.sport,
  );
  const [other, custom] = useState("");
  const [slot, time] = useState("Weekend mornings");
  const [role, as] = useState("Player");
  const [count, size] = useState("1");
  const [result, say] = useState("");
  const [error, warn] = useState("");
  const local = s.games.filter(
    (g) =>
      !g.cancelled && epoch(g) > now && fits(g, place) && g.sport === sport,
  );
  const label = cityName(place);
  const draft = [
    "KhelClan · " + role + " interest",
    label + " · " + place.state,
    (sport === "Other" ? other.trim() : sport) + " · " + slot,
    role === "Player"
      ? "Players interested, including me · " + count
      : "I can help as a " + role.toLowerCase() + ".",
    "Looking for others nearby. This is a request, not a confirmed game.",
  ].join("\n");
  function valid() {
    if (!place.state || !place.city.trim()) {
      warn("Choose a state or union territory and enter a city.");
      return false;
    }
    warn("");
    return true;
  }
  return (
    <section className="kc-wrap kc-page field-region">
      <div className="kc-kicker">Local play / India</div>
      <h1>Where do you play?</h1>
      <p>
        Pick a city to personalise game discovery. Smaller towns are welcome
        too.
      </p>
      <div className="kc-row">
        {popular.map((x) => (
          <button
            key={x}
            className="kc-chip"
            aria-pressed={place.city === x && !place.locality}
            onClick={() => {
              setPlace(cityChoice(x));
              say("");
              warn("");
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="field-region-grid">
        <form
          className="kc-panel kc-form"
          onChange={() => {
            say("");
            warn("");
          }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid()) return;
            if (sport === "Other" && !other.trim()) {
              warn("Enter a sport.");
              return;
            }
            update({
              place: {
                ...place,
                city: place.city.trim(),
                locality: place.locality.trim(),
              },
              interest: draft,
            });
            say(
              transient
                ? "Saved for this session only. Nothing sent."
                : "Saved on this device. Nothing sent.",
            );
          }}
        >
          <h2>Choose your area</h2>
          <label>
            State or union territory
            <select
              required
              value={place.state}
              onChange={(e) => setPlace({ ...india, state: e.target.value })}
            >
              <option value="">Choose a region</option>
              {Object.keys(states).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            City or town
            <input
              required
              maxLength={60}
              list="towns"
              value={place.city}
              onChange={(e) =>
                setPlace({ ...place, city: e.target.value, locality: "" })
              }
              placeholder="Select or type a town"
            />
          </label>
          <datalist id="towns">
            {(states[place.state] || popular).map((x) => (
              <option value={x} key={x} />
            ))}
          </datalist>
          <label>
            Locality (optional)
            <input
              value={place.locality}
              maxLength={50}
              onChange={(e) => setPlace({ ...place, locality: e.target.value })}
              placeholder="Neighbourhood, not street address"
            />
          </label>
          <label>
            Sport
            <select value={sport} onChange={(e) => choose(e.target.value)}>
              {[...sports, "Other"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {sport === "Other" && (
            <label>
              Which sport?
              <input
                required
                maxLength={40}
                value={other}
                onChange={(e) => custom(e.target.value)}
              />
            </label>
          )}
          <button
            type="button"
            className="kc-btn"
            onClick={() => {
              if (valid()) {
                update({
                  place: {
                    ...place,
                    city: place.city.trim(),
                    locality: place.locality.trim(),
                  },
                });
                navigate(
                  "/games" +
                    (sport === "Other"
                      ? ""
                      : "?sport=" + encodeURIComponent(sport)),
                );
              }
            }}
          >
            Use this location <MapPin />
          </button>
          <button
            type="button"
            className="kc-chip"
            onClick={() => {
              setPlace(india);
              update({ place: india });
              say("Showing all regions.");
              warn("");
            }}
          >
            Show all India
          </button>
          {error && (!place.state || !place.city.trim()) && (
            <p role="alert">{error}</p>
          )}
          <h2>Bring a game here</h2>
          <p>
            Build a request to share with your local group. This preview cannot
            send it to KhelClan.
          </p>
          <label>
            I’m a
            <select value={role} onChange={(e) => as(e.target.value)}>
              {[
                "Player",
                "Host",
                "Venue partner",
                "Coach",
                "Corporate organiser",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {role === "Player" && (
            <label>
              Players including you
              <input
                type="number"
                min={1}
                max={500}
                required
                value={count}
                onChange={(e) => size(e.target.value)}
              />
            </label>
          )}
          <label>
            Preferred time
            <select value={slot} onChange={(e) => time(e.target.value)}>
              {[
                "Weekend mornings",
                "Weekend evenings",
                "Weekday mornings",
                "Weekday evenings",
                "Flexible",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button className="kc-btn">Save request on this device</button>
          {error && place.state && !!place.city.trim() && (
            <p role="alert">{error}</p>
          )}
          <p role="status">{result}</p>
          {s.interest && (
            <>
              <label>
                Last saved request
                <textarea readOnly rows={6} value={s.interest} />
              </label>
              <div className="kc-row">
                <button
                  type="button"
                  className="kc-chip"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(s.interest);
                      say("Copied. Share it with your group.");
                    } catch {
                      say("Select the text to copy it manually.");
                    }
                  }}
                >
                  <Copy /> Copy
                </button>
                <a
                  download="KhelClan-request.txt"
                  href={
                    "data:text/plain;charset=utf-8," +
                    encodeURIComponent(s.interest)
                  }
                >
                  Download
                </a>
                <button
                  type="button"
                  className="kc-chip"
                  onClick={() => {
                    update({ interest: "" });
                    say("Request cleared.");
                  }}
                >
                  Clear
                </button>
              </div>
            </>
          )}
        </form>
        <div className="field-local">
          <div className="kc-kicker">
            Preview schedule · {place.state || "All regions"}
          </div>
          <h2>
            {sport === "Other" ? other || "Sport" : sport} in {label}
          </h2>
          {local.length ? (
            <Cards games={local} />
          ) : (
            <>
              <p>
                No matching sample games here. Start a group or save a request
                for your preferred time.
              </p>
              <Link to="/groups/create">
                Start a group <ArrowRight />
              </Link>
            </>
          )}
          <h3>How a local game gets started</h3>
          <p>
            Players agree on a sport and time. A local organiser checks the
            numbers, confirms a venue and shares the cost and cancellation rules
            before anyone commits.
          </p>
          <Link to="/">Back to KhelClan →</Link>
        </div>
      </div>
    </section>
  );
}

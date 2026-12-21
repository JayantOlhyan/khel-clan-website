import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
export const photos: Record<string, string> = {
  Football: "1518605368461-1ee51a4bbce4",
  Cricket: "1540747913346-19e32dc3e97e",
  Basketball: "1546519638-68e109498ffc",
  Badminton: "1626224583764-f87db24ac4ea",
  Volleyball: "1612872087720-bb876e2e67d1",
};
export const sports = Object.keys(photos);
export const photo = (sport: string, width = 800) =>
  "https://images.unsplash.com/photo-" +
  photos[sport] +
  "?auto=format&fit=crop&w=" +
  width +
  "&q=78";
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const day = (offset = 0, now = Date.now()) =>
  new Date(now + 19800000 + offset * 86400000).toISOString().slice(0, 10);
export type Match = {
  id: string;
  title: string;
  sport: string;
  venue: string;
  area: string;
  city: string;
  start: string;
  duration: number;
  capacity: number;
  fee: number;
  level: string;
  host: string;
  roster: string[];
  notes: string;
  cancelled?: boolean;
  attended?: string[];
  notice?: string;
};
export const epoch = (g: Match) => Date.parse(g.start + ":00+05:30");
export const when = (g: Match) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(epoch(g));
export const price = (g: Match) => (g.fee ? "₹" + g.fee : "Free");
export const people = [
  "Aman",
  "Riya",
  "Kabir",
  "Zoya",
  "Arjun",
  "Dev",
  "Naina",
  "Vikram",
  "Meera",
  "Ishaan",
  "Aarav",
  "Kriti",
  "Karan",
  "Maya",
];
export function sampleGames() {
  function match(
    id: string,
    title: string,
    sport: string,
    venue: string,
    area: string,
    city: string,
    time: string,
    offset: number,
    capacity: number,
    n: number,
    fee: number,
    level: string,
    notes: string,
  ): Match {
    return {
      id,
      title,
      sport,
      venue,
      area,
      city,
      start: day(offset) + "T" + time,
      capacity,
      duration: 90,
      fee,
      level,
      host: people[Number(id) - 1],
      roster: people.slice(0, n),
      notes,
    };
  }
  return [
    match(
      "1",
      "Evening football match",
      "Football",
      "Green Field Arena",
      "Hauz Khas",
      "Delhi",
      "19:00",
      1,
      14,
      8,
      120,
      "All levels",
      "Seven a side on grass. Bring turf shoes and a light and dark shirt.",
    ),
    match(
      "2",
      "Weekend cricket match",
      "Cricket",
      "Saket Sports Complex",
      "Saket",
      "Delhi",
      "08:00",
      7 - new Date(day() + "T00:00Z").getUTCDay(),
      22,
      11,
      150,
      "All levels",
      "Two teams of eleven. Bring a bat if you have one.",
    ),
    match(
      "3",
      "Half court basketball",
      "Basketball",
      "Urban Sports Hub",
      "Malviya Nagar",
      "Delhi",
      "18:00",
      2,
      12,
      6,
      80,
      "Intermediate",
      "Three on three, rotating after every game to eleven.",
    ),
    match(
      "4",
      "Evening badminton",
      "Badminton",
      "Smash Arena",
      "Lajpat Nagar",
      "Delhi",
      "20:30",
      2,
      8,
      8,
      100,
      "All levels",
      "Doubles on two courts. Bring a racket and non-marking shoes.",
    ),
    match(
      "5",
      "Night football",
      "Football",
      "City Football Turf",
      "Mayur Vihar",
      "Delhi",
      "21:00",
      3,
      16,
      10,
      150,
      "Intermediate",
      "Eight a side under lights.",
    ),
    match(
      "6",
      "Morning doubles",
      "Badminton",
      "Sector 11 Sports Complex",
      "Dwarka",
      "Delhi",
      "07:30",
      1,
      8,
      5,
      180,
      "Beginner",
      "A social doubles session with rotating partners.",
    ),
    match(
      "7",
      "Sunday kickabout",
      "Football",
      "Sector 17 Ground",
      "Dwarka",
      "Delhi",
      "17:00",
      7 - new Date(day() + "T00:00Z").getUTCDay(),
      10,
      9,
      0,
      "All levels",
      "Five a side. No boots with metal studs.",
    ),
    match(
      "8",
      "Open volleyball",
      "Volleyball",
      "Community Court",
      "Sector 62",
      "Noida",
      "18:00",
      3,
      12,
      7,
      0,
      "Beginner",
      "Learn to serve before a friendly game.",
    ),
    match(
      "9",
      "Box cricket",
      "Cricket",
      "Box Arena",
      "Sector 45",
      "Gurugram",
      "20:00",
      4,
      12,
      9,
      200,
      "All levels",
      "Six overs per side with a soft ball.",
    ),
  ];
}
export type Group = {
  id: string;
  name: string;
  sport: string;
  area: string;
  description: string;
};
type Profile = { name: string; area: string; sport: string; level: string };
export type State = {
  place: import("./india").Place;
  interest: string;
  games: Match[];
  profile: Profile;
  saved: string[];
  joined: string[];
  waiting: string[];
  groups: Group[];
  following: string[];
  alerts: string[];
  blocked: string[];
  ratings: Record<string, number>;
  requests: Record<string, string[]>;
  reminders: boolean;
};
function initial(): State {
  return {
    games: sampleGames(),
    place: { city: "", state: "", locality: "" },
    interest: "",
    profile: { name: "", area: "", sport: "Football", level: "All levels" },
    saved: [],
    joined: [],
    waiting: [],
    groups: [],
    following: [],
    alerts: [],
    blocked: [],
    ratings: {},
    requests: {},
    reminders: true,
  };
}
export const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
export const spots = (g: Match, s: State) =>
  g.capacity - g.roster.length - Number(s.joined.includes(g.id));
export function participation(s: State, g: Match, now = Date.now()) {
  if (g.cancelled || epoch(g) <= now || g.host === "You") return null;
  const field = s.joined.includes(g.id)
    ? "joined"
    : s.waiting.includes(g.id) || spots(g, s) <= 0
      ? "waiting"
      : "joined";
  const leaving = s[field].includes(g.id);
  return {
    [field]: toggle(s[field], g.id),
    alerts: [
      (leaving
        ? "Left "
        : field === "waiting"
          ? "Waitlisted for "
          : "Joined ") + g.title,
      ...s.alerts,
    ].slice(0, 50),
  };
}
export const storageKey = "khelclan.preview.1";
export let transient = false;
const storage = {
  getItem: (key: string) => {
    try {
      const value = localStorage.getItem(key);
      if (value) JSON.parse(value);
      return value;
    } catch {
      transient = true;
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      transient = true;
    }
  },
  removeItem: (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch {
      transient = true;
    }
  },
};
export const useClub = create<State>()(
  persist(initial, {
    name: storageKey,
    storage: createJSONStorage(() => storage),
  }),
);
export const update = useClub.setState;
export const reset = () => {
  update(initial(), true);
  useClub.persist.clearStorage();
};
export function change(g: Match, note: string) {
  update((s) => ({
    games: [g, ...s.games.filter((m) => m.id !== g.id)],
    alerts: [note + " · " + g.title, ...s.alerts].slice(0, 50),
  }));
}
export function calendar(g: Match) {
  const stamp = (t: number) =>
    new Date(t).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const clean = (x: string) =>
    x.replace(/[\r\n]/g, " ").replace(/[\\,;]/g, "\\$&");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//KhelClan//Preview//EN",
    "BEGIN:VEVENT",
    "UID:" + g.id + "@khelclan.online",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(epoch(g)),
    "DTEND:" + stamp(epoch(g) + 60000 * g.duration),
    "SUMMARY:Preview - " + clean(g.title),
    "LOCATION:" + clean(g.venue + ", " + g.area + ", " + g.city),
    "STATUS:TENTATIVE",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

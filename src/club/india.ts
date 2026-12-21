import type { Match } from "./model";
export const states: Record<string, string[]> = {
  "Andaman and Nicobar Islands": ["Sri Vijaya Puram"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada"],
  "Arunachal Pradesh": ["Itanagar"],
  Assam: ["Guwahati", "Silchar"],
  Bihar: ["Patna", "Gaya"],
  Chandigarh: ["Chandigarh"],
  Chhattisgarh: ["Raipur", "Bhilai"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Silvassa", "Daman"],
  Delhi: ["Delhi"],
  Goa: ["Panaji", "Margao"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara"],
  Haryana: ["Gurugram", "Faridabad", "Rohtak"],
  "Himachal Pradesh": ["Shimla", "Dharamshala"],
  "Jammu and Kashmir": ["Srinagar", "Jammu"],
  Jharkhand: ["Ranchi", "Jamshedpur"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru"],
  Kerala: ["Kochi", "Kozhikode", "Thiruvananthapuram"],
  Ladakh: ["Leh"],
  Lakshadweep: ["Kavaratti"],
  "Madhya Pradesh": ["Indore", "Bhopal"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Thane"],
  Manipur: ["Imphal"],
  Meghalaya: ["Shillong"],
  Mizoram: ["Aizawl"],
  Nagaland: ["Kohima", "Dimapur"],
  Odisha: ["Bhubaneswar", "Cuttack"],
  Puducherry: ["Puducherry"],
  Punjab: ["Ludhiana", "Amritsar", "Mohali"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur"],
  Sikkim: ["Gangtok"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai"],
  Telangana: ["Hyderabad", "Warangal"],
  Tripura: ["Agartala"],
  "Uttar Pradesh": ["Noida", "Lucknow", "Ghaziabad", "Varanasi"],
  Uttarakhand: ["Dehradun", "Haldwani"],
  "West Bengal": ["Kolkata", "Siliguri"],
};
export const popular = [
  "Delhi",
  "Noida",
  "Gurugram",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Guwahati",
  "Kochi",
  "Jaipur",
];
export type Place = { state: string; city: string; locality: string };
export const india: Place = { state: "", city: "", locality: "" };
export const norm = (s: string) =>
  s
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, " ");
export function stateOf(city: string) {
  return (
    Object.keys(states).find((k) =>
      states[k].some((x) => norm(x) === norm(city)),
    ) || ""
  );
}
export const cityChoice = (city: string) => ({
  city,
  state: stateOf(city),
  locality: "",
});
export const cityName = (p: Place) =>
  [p.locality, p.city].filter(Boolean).join(", ") || "India";
export const fits = (g: Match, p: Place) =>
  !p.city ||
  (norm(g.city) === norm(p.city) &&
    (!p.state || !stateOf(g.city) || stateOf(g.city) === p.state) &&
    (!p.locality || norm(p.locality) === norm(g.area)));
export const services = [
  [
    "Pickup games",
    "For solo players",
    "Come on your own. Pick a game by skill level, check who’s joining and see the cost of one place.",
    "A waitlist place is never a confirmed spot. Check the final lineup before you travel.",
    "Find a game",
    "/games",
  ],
  [
    "Groups & teammates",
    "For regulars",
    "Start a weekly group or find players who prefer the same sport and time. Follow a group to find it again in My club.",
    "Group membership doesn’t reserve a court or add you to every game.",
    "Explore groups",
    "/groups",
  ],
  [
    "Hosting & coordination",
    "For organisers",
    "Set the format, capacity and price. Review requests, share updates and take attendance from one match sheet.",
    "Confirm the venue separately. Count the host in the capacity if they’re playing.",
    "Host a game",
    "/games/create",
  ],
  [
    "Venues & courts",
    "For players and venue partners",
    "Compare nearby grounds and courts, see which games use a venue and get directions. Venue partners can outline their available slots.",
    "Listings are examples. Availability, lights, changing rooms and equipment need venue confirmation.",
    "Browse venues",
    "/venues",
  ],
  [
    "Coaches & academies",
    "For learners",
    "Explore coaching profiles and training groups. Choose a sport and ask about level, batch size and trial sessions.",
    "Agree on the trainer, session length, fees and equipment before enrolling.",
    "Find coaches",
    "/coaches",
  ],
  [
    "Events & tournaments",
    "For clubs and teams",
    "Explore open days and competitions. Bring a squad or ask the organiser if solo players can enter.",
    "Entry opens only after the organiser publishes dates, eligibility, team size and rules.",
    "View tournaments",
    "/tournaments",
  ],
  [
    "Corporate sports days",
    "For workplaces",
    "Plan a team day around headcount, accessible venues, time available and a mix of beginner and competitive formats.",
    "A brief starts planning. Venue, staffing, equipment and a written quote must be agreed separately.",
    "Prepare a team brief",
    "/corporate",
  ],
  [
    "Clips & results",
    "For the team after play",
    "Review a match clip on your own device. Shared highlights and local leaderboards are planned for participating venues.",
    "Ask everyone featured before sharing. Video upload and official rankings are unavailable.",
    "Preview a clip",
    "/dashboard/clips",
  ],
];
export const conditions = [
  [
    "Who can join?",
    "Check the skill level, format, age requirements and equipment with the organiser. Open games welcome individual requests. A host may need to approve your place.",
    "Community guidelines",
    "/community-guidelines",
  ],
  [
    "What does a game cost?",
    "Each match shows its own example fee per player in rupees. Check whether equipment, coaching and venue hire are included. This preview collects no money.",
    "Fees",
    "/pricing",
  ],
  [
    "What if I have to cancel?",
    "Open the game in My club and choose Leave game. A host can cancel from Manage game. In this preview, changes only affect this browser.",
    "Cancellations",
    "/cancellation-policy",
  ],
  [
    "What happens in rain or a venue closure?",
    "Check with the host before setting out. A replacement slot, cancellation deadline and refund terms need to be stated for each live game before payment. No payment or refund is processed here.",
    "Refunds",
    "/refund-policy",
  ],
  [
    "How should players treat each other?",
    "Respect the agreed rules, arrive on time and stop play if conditions become unsafe. Raise urgent issues directly with venue staff. This preview cannot deliver incident reports.",
    "Safety",
    "/safety",
  ],
  [
    "What happens to my information?",
    "Location preferences and saved requests stay in this browser. Clear them in Preferences. A copied request is yours to share. Never include a home address or private details.",
    "Privacy",
    "/privacy",
  ],
  [
    "When does my city go live?",
    "The plan is to group requests by sport, locality and time. A local host and venue must confirm a slot before it can open. A request is not a reservation or a promised launch date.",
    "Preview terms",
    "/terms",
  ],
];

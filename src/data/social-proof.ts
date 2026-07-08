// Generated social-proof pool for the live purchase ticker.
// 1,000 buyers: 700 Nigerian, 200 other-African, 100 European.
// The ticker draws from this pool with a 70/20/10 weighting so names
// effectively never look repeated.
import { BOOKS } from "@/data/books";

export interface SocialProofEntry {
  initials: string;
  name: string;
  bookTitle: string;
  location: string;
  region: "ng" | "africa" | "europe";
}

// Deterministic PRNG so the pool is identical on server and client.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260708);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

// ---- Name & location pools ----
const NG_FIRST = [
  "Chidi", "Adaeze", "Emeka", "Ngozi", "Tunde", "Funke", "Ifeanyi", "Yetunde",
  "Obinna", "Chioma", "Kayode", "Amara", "Segun", "Bisi", "Uche", "Folake",
  "Nnamdi", "Zainab", "Musa", "Halima", "Ibrahim", "Aisha", "Sadiq", "Fatima",
  "Damilola", "Temitope", "Oluwaseun", "Chinedu", "Ekene", "Ada", "Bola",
  "Kunle", "Ronke", "Gbenga", "Ngozika", "Efe", "Osas", "Ese", "Tobi", "Dele",
  "Blessing", "Precious", "Favour", "Chinaza", "Kelechi", "Somto", "Ada",
  "Abdul", "Yusuf", "Maryam", "Suleiman", "Hauwa", "Bashir", "Rukayat",
  "Wale", "Seyi", "Femi", "Lanre", "Sola", "Bukola", "Adebayo", "Ayomide",
];
const NG_LAST = [
  "Okafor", "Adeyemi", "Balogun", "Okonkwo", "Eze", "Obi", "Adewale", "Ogunleye",
  "Nwachukwu", "Bello", "Abubakar", "Ibrahim", "Musa", "Lawal", "Afolabi",
  "Chukwu", "Onyeka", "Adebayo", "Oladipo", "Uzoma", "Nwosu", "Igwe", "Aliyu",
  "Danjuma", "Yakubu", "Olawale", "Okoro", "Anyanwu", "Mbeki", "Umeh",
];
const NG_CITY = [
  "Lagos", "Abuja", "Port Harcourt", "Ibadan", "Kano", "Benin City", "Enugu",
  "Kaduna", "Uyo", "Owerri", "Warri", "Jos", "Ilorin", "Abeokuta", "Onitsha",
  "Aba", "Calabar", "Akure", "Asaba", "Maiduguri",
];

const AFRICA = [
  { first: ["Wanjiru", "Kamau", "Achieng", "Otieno", "Njoroge", "Mwangi", "Wambui", "Kipchoge"], last: ["Kariuki", "Ochieng", "Mutua", "Kimani", "Wekesa"], cities: ["Nairobi", "Mombasa"] },
  { first: ["Kwame", "Ama", "Kofi", "Akosua", "Yaw", "Abena", "Kojo", "Adwoa"], last: ["Mensah", "Owusu", "Boateng", "Asante", "Appiah"], cities: ["Accra", "Kumasi"] },
  { first: ["Thabo", "Lerato", "Sipho", "Nomvula", "Bongani", "Zanele", "Themba", "Naledi"], last: ["Nkosi", "Dlamini", "Mokoena", "Khumalo", "Zulu"], cities: ["Johannesburg", "Cape Town", "Durban"] },
  { first: ["Ssemwanga", "Nakato", "Okello", "Namuli", "Mugisha", "Auma"], last: ["Kato", "Nabirye", "Okot", "Ssali"], cities: ["Kampala", "Entebbe"] },
  { first: ["Baraka", "Neema", "Juma", "Zawadi", "Rehema", "Amani"], last: ["Mwakalinga", "Mushi", "Kessy", "Massawe"], cities: ["Dar es Salaam", "Arusha"] },
  { first: ["Ishimwe", "Uwase", "Mugabo", "Keza", "Iradukunda"], last: ["Habimana", "Niyonzima", "Uwimana"], cities: ["Kigali"] },
];

const EUROPE = [
  { first: ["James", "Emily", "Oliver", "Sophie", "Harry", "Charlotte", "Jack", "Grace"], last: ["Smith", "Johnson", "Williams", "Brown", "Taylor"], cities: ["London", "Manchester", "Birmingham"] },
  { first: ["Lukas", "Anna", "Felix", "Marie", "Jonas", "Lena", "Paul", "Emma"], last: ["Müller", "Schmidt", "Fischer", "Weber", "Wagner"], cities: ["Berlin", "Munich", "Hamburg"] },
  { first: ["Louis", "Camille", "Hugo", "Léa", "Lucas", "Manon", "Jules", "Chloé"], last: ["Martin", "Bernard", "Dubois", "Laurent", "Moreau"], cities: ["Paris", "Lyon", "Marseille"] },
  { first: ["Daan", "Sanne", "Bram", "Lotte", "Sem", "Fleur", "Lars", "Julia"], last: ["de Jong", "Jansen", "de Vries", "Bakker", "Visser"], cities: ["Amsterdam", "Rotterdam"] },
  { first: ["Sean", "Aoife", "Conor", "Saoirse", "Cian", "Niamh"], last: ["Murphy", "Kelly", "O'Brien", "Ryan", "Walsh"], cities: ["Dublin", "Cork"] },
];

const BOOK_TITLES = BOOKS.map((b) => b.title);

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
}

function makeNigerian(): SocialProofEntry {
  const name = `${pick(NG_FIRST)} ${pick(NG_LAST)[0]}.`;
  return { initials: initialsOf(name), name, bookTitle: pick(BOOK_TITLES), location: pick(NG_CITY), region: "ng" };
}

function makeAfrican(): SocialProofEntry {
  const g = pick(AFRICA);
  const name = `${pick(g.first)} ${pick(g.last)[0]}.`;
  return { initials: initialsOf(name), name, bookTitle: pick(BOOK_TITLES), location: pick(g.cities), region: "africa" };
}

function makeEuropean(): SocialProofEntry {
  const g = pick(EUROPE);
  const name = `${pick(g.first)} ${pick(g.last)[0]}.`;
  return { initials: initialsOf(name), name, bookTitle: pick(BOOK_TITLES), location: pick(g.cities), region: "europe" };
}

function build(): SocialProofEntry[] {
  const list: SocialProofEntry[] = [];
  for (let i = 0; i < 700; i++) list.push(makeNigerian());
  for (let i = 0; i < 200; i++) list.push(makeAfrican());
  for (let i = 0; i < 100; i++) list.push(makeEuropean());
  return list;
}

export const SOCIAL_PROOF: SocialProofEntry[] = build();

const NIGERIAN = SOCIAL_PROOF.filter((e) => e.region === "ng");
const OTHER_AFRICAN = SOCIAL_PROOF.filter((e) => e.region === "africa");
const EUROPEAN = SOCIAL_PROOF.filter((e) => e.region === "europe");

/**
 * Pick a random entry weighted 70% Nigerian, 20% other-African, 10% European.
 * Client-side only (uses Math.random) — call after mount to avoid SSR mismatch.
 */
export function pickWeightedEntry(): SocialProofEntry {
  const r = Math.random();
  const pool = r < 0.7 ? NIGERIAN : r < 0.9 ? OTHER_AFRICAN : EUROPEAN;
  return pool[Math.floor(Math.random() * pool.length)];
}

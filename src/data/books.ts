// Demo catalogue. Replace with Cloud-backed query once backend is enabled.
import aiIncomeBlueprintCover from "@/assets/covers/ai-income-blueprint.jpg";
import aiSideHustleStarterCover from "@/assets/covers/ai-side-hustle-starter.jpg";

export type BookCategory = "money" | "ai" | "mindset";

export interface Book {
  slug: string;
  title: string;
  subtitle: string;
  hook: string;
  description: string;
  author: string;
  category: BookCategory;
  priceNgn: number;
  priceUsd: number;
  /** Pre-discount original price (struck through) — powers the ~40% off vibe. */
  originalNgn: number;
  originalUsd: number;
  pages: number;
  rating: number;
  reviewCount: number;
  sold: number;
  featured: boolean;
  /** When true the book has no content yet — shown as locked "Coming soon". */
  comingSoon?: boolean;
  // Cover style — we render text-based covers with a gradient palette per book
  // so the storefront looks real before real artwork ships.
  cover: {
    palette: [string, string]; // tailwind class names for gradient
    accent: string;
    typeColor: string;
  };
  /** Optional real cover artwork path (imported asset URL). When present, BookCover renders the image. */
  coverImage?: string;
  /** Optional demo/real reader assets. When present the book is readable in /read/$slug. */
  reader?: {
    pdfUrl: string;
    manifestUrl: string;
    isDemo?: boolean;
  };
  whatsInside: string[];
  forYouIf: string[];
  testimonials: Array<{ name: string; role: string; quote: string; verified: boolean }>;
  faqs: Array<{ q: string; a: string }>;
}

export const BOOKS: Book[] = [
  {
    slug: "ai-side-hustle-starter",
    title: "AI Side Hustle Starter",
    subtitle: "The complete beginner's guide to earning $500+/month with AI",
    hook: "No tech skills. No laptop. Just your phone and 45 minutes a day.",
    description:
      "The complete beginner's guide to making $500+ a month with AI — using only free tools. Five proven hustles, a client-ready prompting system, real outreach scripts, and a 30-day plan you can follow in 45 minutes a day. Real strategies, real stories, real results.",
    author: "Editorial Team",
    category: "ai",
    priceNgn: 5500,
    priceUsd: 4,
    originalNgn: 9200,
    originalUsd: 7,
    pages: 96,
    rating: 4.9,
    reviewCount: 312,
    sold: 3120,
    featured: true,
    cover: {
      palette: ["from-accent", "to-indigo-400"],
      accent: "bg-accent/30",
      typeColor: "text-accent",
    },
    coverImage: aiSideHustleStarterCover,
    whatsInside: [
      "5 proven ways to make $500+/month with free AI tools",
      "The RTCF prompting formula for client-ready output",
      "Word-for-word pitch and outreach scripts that get replies",
      "How to build a portfolio with zero clients",
      "A 30-day plan you can follow in 45 minutes a day",
      "Pricing, boundaries, and the one-page client agreement",
    ],
    forYouIf: [
      "You're a complete beginner with no tech skills",
      "You only have a phone and a little time each evening",
      "You want a clear, honest step-by-step path — not hype",
    ],
    testimonials: [
      {
        name: "James O.",
        role: "Evenings-only freelancer",
        quote:
          "Sent five pitches in my first week, landed my first client by Wednesday. Six months later I'm at $700/month working evenings only.",
        verified: true,
      },
      {
        name: "Laura M.",
        role: "Teacher turned resume writer",
        quote:
          "I offered $25 resume rewrites and was fully booked in four days. This is the first guide that actually told me what to do.",
        verified: true,
      },
      {
        name: "Chidi A.",
        role: "Student, part-time",
        quote:
          "I did it all from my phone between lectures. My third client became a monthly retainer — I cleared $540 last month.",
        verified: true,
      },
      {
        name: "Grace T.",
        role: "Stay-at-home mum",
        quote:
          "No laptop, no experience, just the scripts in this guide. I landed two clients in my first week and haven't looked back.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "Do I need a laptop or any tech skills?",
        a: "No. Everything runs from your phone using free tools — ChatGPT, Claude, Canva, Google Docs, and WhatsApp Business.",
      },
      {
        q: "How fast can I make my first money?",
        a: "The fastest hustle (resume rewriting) can pay within 1–3 days. Most beginners land a first client within two weeks.",
      },
    ],
  },
  {
    slug: "ai-income-blueprint",
    title: "The AI Income Blueprint",
    subtitle: "Automated revenue with LLMs and no-code stacks",
    hook: "Stop trading hours for naira. Build AI assets that earn while you sleep.",
    description:
      "A working operator's manual for assembling automated revenue streams using large language models, agent stacks, and no-code glue. Includes 7 plug-and-play workflows you can clone in a weekend.",
    author: "Editorial Team",
    category: "ai",
    priceNgn: 8900,
    priceUsd: 6,
    originalNgn: 15100,
    originalUsd: 10,
    pages: 184,
    rating: 4.9,
    reviewCount: 124,
    sold: 1240,
    featured: true,
    cover: {
      palette: ["from-emerald-900", "to-zinc-950"],
      accent: "bg-emerald-500/30",
      typeColor: "text-emerald-300",
    },
    coverImage: aiIncomeBlueprintCover,
    reader: {
      pdfUrl: "/books/ai-income-blueprint-demo.pdf",
      manifestUrl: "/books/ai-income-blueprint-demo.manifest.json",
      isDemo: true,
    },
    whatsInside: [
      "7 cloneable AI workflow blueprints",
      "Prompting frameworks for revenue-generating output",
      "How to price and pitch AI services in Nigeria and abroad",
      "Tooling stack: which APIs are worth the spend, which aren't",
      "Case studies of 3 operators earning $2-8k/mo solo",
    ],
    forYouIf: [
      "You've played with ChatGPT but haven't turned it into income",
      "You want a clear, non-hyped plan instead of guru fluff",
      "You're comfortable spending 2-4 hours/week building",
    ],
    testimonials: [
      {
        name: "Tunde A.",
        role: "Solo founder, Lagos",
        quote:
          "Cloned the email-research workflow on day three. Landed a $400 retainer the following week. The blueprint isn't theory — it's instructions.",
        verified: true,
      },
      {
        name: "Sarah K.",
        role: "Marketer, Abuja",
        quote:
          "I've bought four 'AI money' courses. This is the first one that respected my time.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "Do I need to code?",
        a: "No. Every workflow uses no-code tools (Zapier, Make, Airtable) glued together with prompts.",
      },
      {
        q: "How long does it take to see results?",
        a: "Most readers ship their first workflow within 7 days. Income depends on how aggressively you sell it.",
      },
    ],
  },
  {
    slug: "quiet-money",
    title: "Quiet Money",
    subtitle: "Wealth preservation for volatile markets",
    hook: "Loud money attracts attention. Quiet money compounds.",
    description:
      "A philosophy and mechanics guide for building durable wealth in emerging-market conditions. Naira inflation hedging, low-visibility asset structures, and the discipline behind boring portfolios.",
    author: "Editorial Team",
    category: "money",
    priceNgn: 7500,
    priceUsd: 5,
    originalNgn: 12700,
    originalUsd: 9,
    pages: 142,
    rating: 5.0,
    reviewCount: 89,
    sold: 850,
    featured: true,
    cover: {
      palette: ["from-zinc-800", "to-zinc-950"],
      accent: "bg-amber-400/20",
      typeColor: "text-amber-200",
    },
    whatsInside: [
      "Naira hedging without crypto roulette",
      "Asset allocation for ₦500k–₦50m portfolios",
      "How to structure income so taxes don't gut it",
      "The 'one-decision' portfolio for busy operators",
    ],
    forYouIf: [
      "You earn well but watch the money evaporate",
      "You want a system, not stock tips",
      "You're tired of finance Twitter noise",
    ],
    testimonials: [
      {
        name: "Adaeze O.",
        role: "Product manager",
        quote:
          "Changed how I think about income vs. wealth. I stopped chasing yield and started chasing structure.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "Is this Nigeria-specific?",
        a: "Examples are Nigeria-first but the frameworks apply to any high-inflation economy.",
      },
    ],
  },
  {
    slug: "prompt-to-profit",
    title: "Prompt to Profit",
    subtitle: "A solo agency, powered by generative intelligence",
    hook: "One operator. AI as the team. Real revenue, real clients.",
    description:
      "The systems-first manual for running a profitable solo agency using AI as your production layer. Includes service productization, pricing, outreach scripts, and delivery templates.",
    author: "Editorial Team",
    category: "ai",
    priceNgn: 11500,
    priceUsd: 8,
    originalNgn: 19500,
    originalUsd: 14,
    pages: 210,
    rating: 4.8,
    reviewCount: 210,
    sold: 2100,
    featured: true,
    comingSoon: true,
    cover: {
      palette: ["from-emerald-800", "to-zinc-950"],
      accent: "bg-emerald-400/30",
      typeColor: "text-emerald-200",
    },
    whatsInside: [
      "5 productized services with full delivery SOPs",
      "Outreach scripts that book calls (with reply rates)",
      "Pricing models for NGN and USD clients",
      "How to handle revisions, scope creep, and refunds",
    ],
    forYouIf: [
      "You've thought about freelancing but don't know where to start",
      "You want to charge in dollars without leaving Nigeria",
    ],
    testimonials: [
      {
        name: "Emeka N.",
        role: "Solo agency, Port Harcourt",
        quote: "Booked 3 calls in week two using the outreach script verbatim.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "Will this work without a portfolio?",
        a: "Yes — chapter 3 walks through the 'manufactured proof' approach for first clients.",
      },
    ],
  },
  {
    slug: "the-naira-compound",
    title: "The Naira Compound",
    subtitle: "Winning the local currency game",
    hook: "The naira isn't your enemy. Misuse of it is.",
    description:
      "A practical, opinionated book on growing naira-denominated wealth without delusion. Side income stacks, savings vehicles that actually work in Nigeria, and the psychology of staying disciplined when everyone around you is chasing fast money.",
    author: "Editorial Team",
    category: "money",
    priceNgn: 5500,
    priceUsd: 4,
    originalNgn: 9400,
    originalUsd: 7,
    pages: 118,
    rating: 4.7,
    reviewCount: 430,
    sold: 430,
    featured: false,
    comingSoon: true,
    cover: {
      palette: ["from-green-900", "to-zinc-950"],
      accent: "bg-green-500/30",
      typeColor: "text-green-300",
    },
    whatsInside: [
      "Savings vehicles ranked by real yield",
      "5 side income stacks under ₦100k starting capital",
      "How to stop lifestyle creep when income jumps",
    ],
    forYouIf: [
      "You earn between ₦300k–₦2m/mo and want to keep more of it",
      "You don't want to leave Nigeria to build wealth",
    ],
    testimonials: [
      {
        name: "Funke A.",
        role: "Engineer",
        quote: "The lifestyle creep chapter alone is worth the price.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "Does this cover crypto?",
        a: "Briefly, and skeptically. This book is about durable systems, not speculation.",
      },
    ],
  },
  {
    slug: "cashflow-os",
    title: "Cashflow OS",
    subtitle: "A complete template for multi-stream income",
    hook: "Multiple incomes feel chaotic. Until you give them a system.",
    description:
      "An operating system for managing 3+ income streams without burning out. Templates, dashboards, decision frameworks, and the tax/structure choices that pay for themselves.",
    author: "Editorial Team",
    category: "money",
    priceNgn: 12500,
    priceUsd: 9,
    originalNgn: 21200,
    originalUsd: 15,
    pages: 248,
    rating: 4.9,
    reviewCount: 92,
    sold: 920,
    featured: true,
    comingSoon: true,
    cover: {
      palette: ["from-zinc-700", "to-zinc-950"],
      accent: "bg-zinc-300/20",
      typeColor: "text-zinc-200",
    },
    whatsInside: [
      "Cashflow dashboard template (Notion + Sheets)",
      "Decision frameworks for which income to grow next",
      "Tax and corporate structure for multi-stream operators",
    ],
    forYouIf: [
      "You already earn from 2+ sources and it's getting messy",
      "You want fewer decisions, not more spreadsheets",
    ],
    testimonials: [
      {
        name: "Kola B.",
        role: "Multi-stream operator",
        quote: "Felt seen. Felt organized. First time in three years.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "Do I need to use Notion?",
        a: "No — Sheets and Airtable versions of every template are included.",
      },
    ],
  },
  {
    slug: "ai-agency-in-30-days",
    title: "AI Agency in 30 Days",
    subtitle: "Step-by-step launch guide",
    hook: "30 days. One AI service. Real money in.",
    description:
      "A day-by-day calendar for launching a profitable AI service agency in 30 days. Niche selection, service definition, outreach, delivery, and the first paying client — laid out day by day so you always know the next step.",
    author: "Editorial Team",
    category: "ai",
    priceNgn: 9900,
    priceUsd: 7,
    originalNgn: 16800,
    originalUsd: 12,
    pages: 196,
    rating: 5.0,
    reviewCount: 150,
    sold: 1500,
    featured: false,
    comingSoon: true,
    cover: {
      palette: ["from-emerald-700", "to-zinc-950"],
      accent: "bg-emerald-400/40",
      typeColor: "text-emerald-100",
    },
    whatsInside: [
      "Day-by-day 30-day launch calendar",
      "Niche selection worksheet",
      "Cold outreach templates (with stats)",
      "Delivery SOPs for the first 3 client projects",
    ],
    forYouIf: [
      "You want a structured sprint, not a course you'll never finish",
      "You're ready to do focused work for 30 days",
    ],
    testimonials: [
      {
        name: "Ifeanyi O.",
        role: "New agency owner",
        quote: "Hit $1,200 in revenue by day 26. Following the calendar literally.",
        verified: true,
      },
    ],
    faqs: [
      {
        q: "What if I miss a day?",
        a: "The calendar has built-in catch-up days. Most readers finish in 35–40 days.",
      },
    ],
  },
];

export function getBookBySlug(slug: string): Book | undefined {
  return BOOKS.find((b) => b.slug === slug);
}

export function getFeaturedBooks(): Book[] {
  return BOOKS.filter((b) => b.featured);
}

export const CATEGORIES: Array<{ id: BookCategory | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "money", label: "Money" },
  { id: "ai", label: "AI" },
  { id: "mindset", label: "Mindset" },
];

// Live ticker — demo entries cycle through these
export const LIVE_PURCHASES = [
  { initials: "JD", name: "John D.", bookTitle: "The Naira Compound", location: "Lagos" },
  { initials: "CO", name: "Chidi O.", bookTitle: "The AI Income Blueprint", location: "Abuja" },
  { initials: "SK", name: "Sarah K.", bookTitle: "Prompt to Profit", location: "Nairobi" },
  { initials: "ME", name: "Marcus E.", bookTitle: "Cashflow OS", location: "London" },
  { initials: "AO", name: "Adaeze O.", bookTitle: "Quiet Money", location: "Port Harcourt" },
  { initials: "TI", name: "Tobi I.", bookTitle: "AI Agency in 30 Days", location: "Ibadan" },
];

export const TESTIMONIALS = [
  {
    name: "Tunde A.",
    role: "Solo founder",
    quote:
      "I've spent thousands on courses that taught me nothing. This library is the first thing that paid for itself.",
    verified: true,
  },
  {
    name: "Adaeze O.",
    role: "Product manager",
    quote:
      "Quiet Money changed how I think about wealth. Not 'get rich quick'. Just rich, slowly, on purpose.",
    verified: true,
  },
  {
    name: "Emeka N.",
    role: "Agency owner",
    quote:
      "The outreach scripts in Prompt to Profit are unreal. Booked 3 client calls in week two.",
    verified: true,
  },
  {
    name: "Funke A.",
    role: "Software engineer",
    quote:
      "Finally a money book written in plain language, with systems I could actually put to work the same week.",
    verified: true,
  },
];


export const SITE_FAQS = [
  {
    q: "How do I access my e-book after paying?",
    a: "You receive an email with your unique Access ID and a reader link. Log in with your email + Access ID anytime to read your library.",
  },
  {
    q: "Can I download the PDF?",
    a: "No. Books are read inside a protected in-browser reader to prevent piracy. You can read on any device once logged in.",
  },
  {
    q: "How does payment work?",
    a: "Prices and payment methods match your country automatically. African buyers pay in their local currency via card, bank transfer, USSD or mobile money (M-Pesa, MTN MoMo and more). Buyers in Europe and elsewhere pay by card in USD.",
  },
  {
    q: "What if I lose access to my account?",
    a: "Use the recovery page — enter the email you bought with and your Access IDs are emailed back to you.",
  },
  {
    q: "Is there a refund policy?",
    a: "Because e-books are delivered instantly and digitally, all sales are final. We invest heavily in making sure each title delivers real value.",
  },
];

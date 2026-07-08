import type { Course } from "./types";
import illoQuietStart from "@/assets/course/illo-quiet-start.jpg";
import illoInflation from "@/assets/course/illo-inflation.jpg";
import illoAllocation from "@/assets/course/illo-allocation.jpg";
import illoHedging from "@/assets/course/illo-hedging.jpg";
import illoStructure from "@/assets/course/illo-structure.jpg";
import illoDiscipline from "@/assets/course/illo-discipline.jpg";

export const quietMoney: Course = {
  slug: "quiet-money",
  title: "Quiet Money",
  subtitle: "Wealth preservation and quiet compounding for volatile markets",
  outcome:
    "By the end, you'll have a boring, one-decision portfolio, an inflation hedge that doesn't rely on gambling, and a structure that keeps more of what you earn — all built without needing to watch the market every day.",
  level: "Beginner",
  modules: [
    // ───────────────────────── MODULE 1 ─────────────────────────
    {
      id: "m1",
      title: "Module 1 · Loud Money vs Quiet Money",
      overview:
        "Understand the difference between looking rich and being wealthy, why visibility is expensive, and the mindset that lets money compound without drama.",
      lessons: [
        {
          id: "m1-l1",
          title: "Loud money vs quiet money",
          summary: "Why the flashiest people are rarely the wealthiest.",
          minutes: 7,
          banner: illoQuietStart,
          blocks: [
            {
              type: "paragraph",
              text: "Loud money is money you can see: the new car, the designer fit, the trip posted before it's even finished. Quiet money is money you can't see — it's compounding in an account, sitting in an asset, working while its owner sleeps. The two feel similar for a few years. Then they diverge sharply.",
            },
            {
              type: "heading",
              text: "The cost of looking rich",
            },
            {
              type: "paragraph",
              text: "Every naira spent proving status is a naira that never gets to compound. Worse, visible wealth invites lifestyle inflation, social pressure, and unwanted attention. Quiet money avoids all three by simply not announcing itself.",
            },
            {
              type: "list",
              items: [
                "Income is what you make. Wealth is what you keep and grow.",
                "High earners can stay broke; quiet savers can become wealthy.",
                "The goal is not to look rich — it's to become financially unbothered.",
              ],
            },
            {
              type: "callout",
              text: "Rule of thumb: if a purchase is mainly for other people to see, it's loud money — and loud money rarely compounds.",
            },
            {
              type: "image",
              src: illoQuietStart,
              caption: "One quietly grows the plant. The other performs wealth. Only one is getting richer.",
            },
          ],
          takeaways: [
            "Loud money is visible spending; quiet money is invisible compounding.",
            "Income is what you make — wealth is what you keep and grow.",
            "Status spending is the biggest silent tax on your future.",
          ],
        },
        {
          id: "m1-l2",
          title: "Income vs wealth",
          summary: "The number that actually matters isn't your salary.",
          minutes: 6,
          blocks: [
            {
              type: "paragraph",
              text: "Most people track the wrong number. They obsess over how much they earn and ignore how much they keep. But wealth is a stock, not a flow — it's the pile you've built, not the water passing through the pipe.",
            },
            {
              type: "heading",
              text: "The keep rate",
            },
            {
              type: "paragraph",
              text: "Your keep rate is the share of income that survives to become an asset. Someone earning ₦2m/month with a 5% keep rate builds slower than someone earning ₦600k with a 30% keep rate. Raising your keep rate is almost always faster than raising your income.",
            },
            {
              type: "quote",
              text: "It's not your salary that makes you rich, it's your spending habits.",
            },
            {
              type: "list",
              items: [
                "Track net worth monthly, not just income.",
                "A raise only helps if the keep rate holds.",
                "Small, boring, automatic saving beats dramatic one-off wins.",
              ],
            },
          ],
          takeaways: [
            "Wealth is a stock (what you've built), income is a flow (what passes through).",
            "Your keep rate matters more than your pay.",
            "Track net worth, not just earnings.",
          ],
        },
      ],
      quiz: {
        id: "m1-quiz",
        title: "Module 1 Quiz · Loud vs Quiet",
        passMark: 70,
        questions: [
          {
            id: "m1-q1",
            prompt: "What best describes 'quiet money'?",
            options: [
              "Money spent on visible status symbols",
              "Money that quietly compounds in assets, out of sight",
              "Money kept only in cash under a mattress",
              "Money earned from a side hustle",
            ],
            answer: 1,
            explanation: "Quiet money is invisible wealth that compounds — the opposite of visible status spending.",
          },
          {
            id: "m1-q2",
            prompt: "Why can a high earner still end up broke?",
            options: [
              "Because high salaries are always taxed to zero",
              "Because their keep rate — what survives to become an asset — is too low",
              "Because income is more important than wealth",
              "Because they invest too conservatively",
            ],
            answer: 1,
            explanation: "Wealth depends on what you keep and grow, not what you earn. A low keep rate defeats a high salary.",
          },
          {
            id: "m1-q3",
            prompt: "Which is the better number to track for building wealth?",
            options: [
              "Monthly income only",
              "Your net worth over time",
              "Your credit card limit",
              "How much your friends earn",
            ],
            answer: 1,
            explanation: "Net worth measures the pile you're building — the true scoreboard of wealth.",
          },
        ],
      },
    },
    // ───────────────────────── MODULE 2 ─────────────────────────
    {
      id: "m2",
      title: "Module 2 · The Inflation Problem",
      overview:
        "See exactly how inflation quietly steals purchasing power, why saving in cash is a slow loss, and the difference between nominal and real returns.",
      lessons: [
        {
          id: "m2-l1",
          title: "How inflation eats your savings",
          summary: "Why the money in your account is shrinking even while the number stays the same.",
          minutes: 8,
          banner: illoInflation,
          blocks: [
            {
              type: "paragraph",
              text: "Inflation is the silent thief. Your account balance can stay the same — or even grow a little — while the amount of goods it can buy quietly falls. In high-inflation economies, cash left idle can lose a huge chunk of its purchasing power in a single year.",
            },
            {
              type: "image",
              src: illoInflation,
              caption: "The stack looks the same, but it's melting. That's inflation.",
            },
            {
              type: "heading",
              text: "The number stays, the value goes",
            },
            {
              type: "paragraph",
              text: "If prices rise 25% in a year and your savings earn 5%, you didn't gain 5% — you lost about 20% in real terms. The balance grew, but what it can buy shrank. This is why 'just saving' is not the same as protecting wealth.",
            },
            {
              type: "callout",
              text: "Cash is not safe in a high-inflation economy. It is a slow, guaranteed loss of purchasing power.",
            },
          ],
          takeaways: [
            "Inflation reduces what your money can buy, even if the balance doesn't fall.",
            "In high-inflation economies, idle cash loses real value fast.",
            "Saving alone is not the same as preserving wealth.",
          ],
        },
        {
          id: "m2-l2",
          title: "Nominal vs real returns",
          summary: "The only return that actually matters is the one after inflation.",
          minutes: 6,
          blocks: [
            {
              type: "paragraph",
              text: "A nominal return is the headline number — 'this account pays 12%'. A real return is that number minus inflation. If inflation is 20%, a 12% nominal return is a -8% real return. You're still going backwards.",
            },
            {
              type: "heading",
              text: "Do the real math",
            },
            {
              type: "list",
              items: [
                "Real return ≈ nominal return − inflation rate.",
                "A high nominal yield can still be a real loss.",
                "Always compare investments in real terms, not headline rates.",
              ],
            },
            {
              type: "callout",
              text: "Chasing the biggest advertised yield is a trap if inflation is bigger. Beat inflation first, then optimise.",
            },
          ],
          takeaways: [
            "Real return = nominal return minus inflation.",
            "A big headline yield can still lose you money in real terms.",
            "Judge every investment after inflation, not before.",
          ],
        },
      ],
      quiz: {
        id: "m2-quiz",
        title: "Module 2 Quiz · Inflation",
        passMark: 70,
        questions: [
          {
            id: "m2-q1",
            prompt: "If prices rise 25% and your savings earn 5%, what happened to your purchasing power?",
            options: [
              "It grew by 5%",
              "It stayed exactly the same",
              "It fell by roughly 20% in real terms",
              "It grew by 30%",
            ],
            answer: 2,
            explanation: "Real return ≈ 5% − 25% = about −20%. The balance grew but bought less.",
          },
          {
            id: "m2-q2",
            prompt: "What is a 'real return'?",
            options: [
              "The advertised interest rate",
              "The return after subtracting inflation",
              "The return before taxes",
              "The highest possible return available",
            ],
            answer: 1,
            explanation: "Real return is the nominal return minus inflation — the only number that reflects actual gain.",
          },
          {
            id: "m2-q3",
            prompt: "Why is holding lots of idle cash risky in a high-inflation economy?",
            options: [
              "Cash can be stolen easily",
              "Banks charge high fees on cash",
              "It quietly loses purchasing power every year",
              "Cash earns too much interest",
            ],
            answer: 2,
            explanation: "Idle cash is a slow, near-guaranteed loss of purchasing power when inflation is high.",
          },
        ],
      },
    },
    // ───────────────────────── MODULE 3 ─────────────────────────
    {
      id: "m3",
      title: "Module 3 · Hedging Without Roulette",
      overview:
        "Build real inflation protection using boring, durable assets — dollar exposure, treasury bills, index funds, and real assets — instead of gambling on hype.",
      lessons: [
        {
          id: "m3-l1",
          title: "Hedging without gambling",
          summary: "Protecting wealth is not the same as betting on it.",
          minutes: 8,
          banner: illoHedging,
          blocks: [
            {
              type: "paragraph",
              text: "Many people hear 'hedge inflation' and immediately think of crypto moonshots or hot stock tips. That's not hedging — that's gambling with extra steps. A real hedge reduces the odds you lose purchasing power. A gamble increases the range of outcomes, both up and down.",
            },
            {
              type: "image",
              src: illoHedging,
              caption: "A hedge is an umbrella, not a roulette wheel.",
            },
            {
              type: "heading",
              text: "The boring hedge menu",
            },
            {
              type: "list",
              items: [
                "Dollar (hard-currency) exposure to offset local currency weakness.",
                "Treasury bills and government instruments for a safer real yield.",
                "Low-cost global index funds for long-term growth above inflation.",
                "Real assets (land, productive property) that hold value over time.",
              ],
            },
            {
              type: "callout",
              text: "If an 'investment' can 10x in a week, it can also drop 90% in a week. That's speculation, not preservation.",
            },
          ],
          takeaways: [
            "Hedging reduces the risk of losing purchasing power; gambling widens outcomes.",
            "Dollar exposure, T-bills, index funds and real assets are the boring hedge menu.",
            "If it can moon overnight, it's speculation — size it accordingly.",
          ],
        },
        {
          id: "m3-l2",
          title: "Diversification, the honest way",
          summary: "Spread risk without pretending you can predict the winner.",
          minutes: 6,
          blocks: [
            {
              type: "paragraph",
              text: "Diversification is admitting you don't know which asset will win — so you own several that tend not to fail at the same time. It's not exciting, but it's the closest thing to a free lunch in finance.",
            },
            {
              type: "heading",
              text: "What good diversification looks like",
            },
            {
              type: "list",
              items: [
                "Across currencies (local + hard currency).",
                "Across asset types (cash equivalents, equities, real assets).",
                "Across time (invest steadily, don't try to time the bottom).",
              ],
            },
            {
              type: "quote",
              text: "Don't look for the needle in the haystack. Just buy the haystack.",
            },
          ],
          takeaways: [
            "Diversification means owning things that don't all fail together.",
            "Spread across currencies, asset types, and time.",
            "Steady investing beats trying to time the market.",
          ],
        },
      ],
      quiz: {
        id: "m3-quiz",
        title: "Module 3 Quiz · Hedging",
        passMark: 70,
        questions: [
          {
            id: "m3-q1",
            prompt: "What is the difference between hedging and gambling?",
            options: [
              "There is no real difference",
              "Hedging reduces the risk of losing purchasing power; gambling widens the range of outcomes",
              "Hedging always earns more than gambling",
              "Gambling is safer than hedging",
            ],
            answer: 1,
            explanation: "A hedge lowers downside risk to purchasing power; a gamble increases the spread of possible outcomes.",
          },
          {
            id: "m3-q2",
            prompt: "Which of these belongs on the 'boring hedge menu'?",
            options: [
              "A coin that promises to 10x in a week",
              "A single hot stock tip from social media",
              "Low-cost global index funds",
              "Betting your savings on one trade",
            ],
            answer: 2,
            explanation: "Low-cost, broad index funds are a durable, boring hedge — not a speculative bet.",
          },
          {
            id: "m3-q3",
            prompt: "What does honest diversification assume?",
            options: [
              "That you can predict which asset will win",
              "That you don't know the winner, so you own several that don't fail together",
              "That one asset is always enough",
              "That timing the market is the key skill",
            ],
            answer: 1,
            explanation: "Diversification is an admission you can't predict the winner, so you spread the risk.",
          },
        ],
      },
    },
    // ───────────────────────── MODULE 4 ─────────────────────────
    {
      id: "m4",
      title: "Module 4 · The Boring Portfolio",
      overview:
        "Build a one-decision portfolio for a ₦500k–₦50m range, set a simple rebalancing rule, and automate it so it runs without your daily attention.",
      lessons: [
        {
          id: "m4-l1",
          title: "The one-decision portfolio",
          summary: "A simple allocation you can set once and mostly leave alone.",
          minutes: 8,
          banner: illoAllocation,
          blocks: [
            {
              type: "paragraph",
              text: "The best portfolio for a busy person is one they'll actually stick to. Complexity is the enemy of consistency. A one-decision portfolio uses a small number of buckets, fixed percentages, and automatic contributions.",
            },
            {
              type: "image",
              src: illoAllocation,
              caption: "A few balanced buckets beat a dozen you can't track.",
            },
            {
              type: "heading",
              text: "An example split (illustrative, not advice)",
            },
            {
              type: "list",
              items: [
                "A safety bucket: cash equivalents and T-bills for stability and emergencies.",
                "A growth bucket: low-cost global index funds for long-term returns.",
                "A hard-currency bucket: dollar assets to offset local currency risk.",
                "An optional real-asset bucket: property or land for the long horizon.",
              ],
            },
            {
              type: "callout",
              text: "The exact percentages matter less than picking them once, writing them down, and sticking to them.",
            },
          ],
          takeaways: [
            "Simplicity is what makes a portfolio survivable.",
            "Use a few fixed buckets: safety, growth, hard currency, optional real assets.",
            "The discipline of sticking to it matters more than the perfect split.",
          ],
        },
        {
          id: "m4-l2",
          title: "Rebalancing and automation",
          summary: "How to keep the plan on track without watching it daily.",
          minutes: 6,
          blocks: [
            {
              type: "paragraph",
              text: "Over time, some buckets grow faster than others and your split drifts. Rebalancing means periodically nudging it back to target — selling a little of what grew, topping up what lagged. Done once or twice a year, it keeps risk in check and quietly forces you to buy low.",
            },
            {
              type: "heading",
              text: "Make it automatic",
            },
            {
              type: "list",
              items: [
                "Set an automatic transfer on payday so saving happens first.",
                "Rebalance on a fixed schedule (e.g. every 6 or 12 months), not on emotion.",
                "Turn off the daily price-checking — it only creates anxiety and bad decisions.",
              ],
            },
            {
              type: "quote",
              text: "The stock market is a device for transferring money from the impatient to the patient.",
            },
          ],
          takeaways: [
            "Rebalancing brings your split back to target and forces buying low.",
            "Automate contributions on payday so saving is not a choice.",
            "Check on a schedule, not on emotion.",
          ],
        },
      ],
      quiz: {
        id: "m4-quiz",
        title: "Module 4 Quiz · The Boring Portfolio",
        passMark: 70,
        questions: [
          {
            id: "m4-q1",
            prompt: "Why does a 'one-decision portfolio' favour simplicity?",
            options: [
              "Because simple portfolios always earn the most",
              "Because a simple plan is one you can actually stick to consistently",
              "Because complex portfolios are illegal",
              "Because simple portfolios never need rebalancing",
            ],
            answer: 1,
            explanation: "Consistency beats complexity — the plan only works if you keep following it.",
          },
          {
            id: "m4-q2",
            prompt: "What does rebalancing do?",
            options: [
              "Guarantees a profit every year",
              "Brings your allocation back to target, quietly forcing you to buy low",
              "Removes all risk from investing",
              "Doubles your returns automatically",
            ],
            answer: 1,
            explanation: "Rebalancing trims what grew and tops up what lagged, keeping risk in check and buying low.",
          },
          {
            id: "m4-q3",
            prompt: "What's the best way to make saving reliable?",
            options: [
              "Save whatever is left at the end of the month",
              "Automate a transfer on payday so saving happens first",
              "Only save in months you feel motivated",
              "Wait for the market to bottom before saving",
            ],
            answer: 1,
            explanation: "Paying yourself first with an automatic transfer removes willpower from the equation.",
          },
        ],
      },
    },
    // ───────────────────────── MODULE 5 ─────────────────────────
    {
      id: "m5",
      title: "Module 5 · Structure & Keep It",
      overview:
        "Structure income and assets so tax, lifestyle creep, and unwanted attention don't drain what you've built — the discipline that turns savings into lasting wealth.",
      lessons: [
        {
          id: "m5-l1",
          title: "Keeping what you build",
          summary: "Structure income so it doesn't leak away.",
          minutes: 7,
          banner: illoStructure,
          blocks: [
            {
              type: "paragraph",
              text: "Building wealth is half the job. Keeping it is the other half. Money leaks out through three main channels: lifestyle creep, avoidable taxes, and disorganised finances. Structure plugs those leaks.",
            },
            {
              type: "image",
              src: illoStructure,
              caption: "Separate money into clear channels and shield what matters.",
            },
            {
              type: "heading",
              text: "The three leaks",
            },
            {
              type: "list",
              items: [
                "Lifestyle creep — every income bump silently turns into a bigger fixed cost.",
                "Avoidable tax — no simple structure or record-keeping means paying more than needed.",
                "Disorganisation — money you can't see is money you can't manage.",
              ],
            },
            {
              type: "callout",
              text: "Separate accounts for spending, saving, and investing turn good intentions into an automatic system.",
            },
          ],
          takeaways: [
            "Keeping wealth is as important as building it.",
            "The three leaks are lifestyle creep, avoidable tax, and disorganisation.",
            "Separate accounts create an automatic keep-it system.",
          ],
        },
        {
          id: "m5-l2",
          title: "The discipline of staying quiet",
          summary: "Why the last mile of wealth is behavioural, not technical.",
          minutes: 6,
          banner: illoDiscipline,
          blocks: [
            {
              type: "paragraph",
              text: "By now you have the mechanics: hedge inflation, build a boring portfolio, plug the leaks. The final ingredient isn't a new asset — it's the discipline to stay quiet and let time do the work. Wealth is built in decades of unremarkable months.",
            },
            {
              type: "heading",
              text: "The quiet habits that compound",
            },
            {
              type: "list",
              items: [
                "Ignore the noise — finance headlines are entertainment, not instructions.",
                "Let winners run and keep contributing through downturns.",
                "Measure progress yearly, not daily.",
                "Keep your wealth private; it removes pressure and temptation.",
              ],
            },
            {
              type: "quote",
              text: "The big money is not in the buying and the selling, but in the waiting.",
            },
          ],
          takeaways: [
            "The last mile of wealth is behavioural, not technical.",
            "Ignore noise, keep contributing, and measure yearly.",
            "Staying quiet removes pressure and lets compounding work.",
          ],
        },
      ],
      quiz: {
        id: "m5-quiz",
        title: "Module 5 Quiz · Structure & Keep It",
        passMark: 70,
        questions: [
          {
            id: "m5-q1",
            prompt: "What is 'lifestyle creep'?",
            options: [
              "A tax on luxury goods",
              "Every income increase quietly turning into a bigger fixed cost",
              "A type of investment fund",
              "The slow rise of inflation",
            ],
            answer: 1,
            explanation: "Lifestyle creep is when rising income silently becomes rising spending, so nothing is kept.",
          },
          {
            id: "m5-q2",
            prompt: "How do separate spending/saving/investing accounts help?",
            options: [
              "They earn higher interest automatically",
              "They turn good intentions into an automatic keep-it system",
              "They eliminate all taxes",
              "They guarantee investment returns",
            ],
            answer: 1,
            explanation: "Separating money into clear channels makes disciplined behaviour the default.",
          },
          {
            id: "m5-q3",
            prompt: "According to the course, what is the final ingredient of building wealth?",
            options: [
              "Finding a secret high-return asset",
              "Timing the market perfectly",
              "The discipline to stay quiet and let time compound",
              "Constantly checking prices to react quickly",
            ],
            answer: 2,
            explanation: "The last mile is behavioural — staying patient and quiet while compounding works.",
          },
        ],
      },
    },
  ],
  challenge: {
    title: "The Quiet Money 30",
    intro:
      "A 30-day challenge to move from theory to a real, running system. Do one small action at a time and check it off. By the end you'll have an inflation hedge, a boring portfolio, and a keep-it structure — quietly working.",
    tasks: [
      {
        id: "c1",
        day: "Days 1-3",
        title: "Audit where your money goes",
        detail:
          "List every fixed cost and last month's spending. Calculate your keep rate: what share of income actually became savings or an asset?",
      },
      {
        id: "c2",
        day: "Days 4-6",
        title: "Kill one loud-money leak",
        detail:
          "Find one recurring status or lifestyle expense you can cut or pause, and redirect that exact amount to saving.",
      },
      {
        id: "c3",
        day: "Days 7-10",
        title: "Open your money channels",
        detail:
          "Set up separate spending, saving, and investing accounts (or sub-accounts) so money can be routed automatically.",
      },
      {
        id: "c4",
        day: "Days 11-14",
        title: "Add a safe real-yield hedge",
        detail:
          "Open a treasury-bill or equivalent low-risk instrument and move an emergency buffer into it. Confirm the yield beats — or at least tracks — inflation.",
      },
      {
        id: "c5",
        day: "Days 15-18",
        title: "Add hard-currency exposure",
        detail:
          "Set up a way to hold dollar (hard-currency) assets and move a first, small amount in to offset local currency risk.",
      },
      {
        id: "c6",
        day: "Days 19-22",
        title: "Start the growth bucket",
        detail:
          "Open access to a low-cost global index fund and make your first contribution, however small.",
      },
      {
        id: "c7",
        day: "Days 23-25",
        title: "Write your one-decision portfolio",
        detail:
          "Decide your target percentages across safety, growth, hard currency, and (optional) real assets. Write them down where you'll see them.",
      },
      {
        id: "c8",
        day: "Days 26-28",
        title: "Automate it",
        detail:
          "Set an automatic payday transfer into your buckets and put a rebalancing reminder on the calendar for 6–12 months out.",
      },
      {
        id: "c9",
        day: "Days 29-30",
        title: "Go quiet",
        detail:
          "Mute the finance noise, remove market apps that create anxiety, and commit to reviewing progress yearly. Your quiet money system is now running.",
      },
    ],
  },
};

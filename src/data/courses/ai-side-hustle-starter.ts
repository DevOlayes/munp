import type { Course } from "./types";
import illoHustleStart from "@/assets/course/illo-hustle-start.jpg";
import illoAiIntern from "@/assets/course/illo-ai-intern.jpg";
import illo500Menu from "@/assets/course/illo-500-menu.jpg";
import illoRtcf from "@/assets/course/illo-rtcf.jpg";
import illoClients from "@/assets/course/illo-clients.jpg";
import illo30Days from "@/assets/course/illo-30days.jpg";
import illoIncomeStream from "@/assets/course/illo-income-stream.jpg";

export const aiSideHustleStarter: Course = {
  slug: "ai-side-hustle-starter",
  title: "AI Side Hustle Starter",
  subtitle: "The complete beginner's guide to earning $500+/month with AI — no tech skills, no laptop required.",
  outcome:
    "By the end, you'll have picked one AI hustle, built a portfolio with zero clients, mastered client-ready prompting, sent your first pitches, and have a 30-day plan that fits into 45 minutes a day.",
  level: "Beginner",
  modules: [
    // ───────────────────────── MODULE 1 ─────────────────────────
    {
      id: "m1",
      title: "Module 1 · AI Is Not What You Think",
      overview:
        "Kill the two biggest misconceptions about AI, understand in plain English exactly what it can do for your bank account, and set up your entire free toolkit from your phone in 15 minutes.",
      lessons: [
        {
          id: "m1-l1",
          title: "The midnight scroll — and why this time is different",
          summary: "Interrupt the pattern of watching other people win.",
          minutes: 6,
          banner: illoHustleStart,
          blocks: [
            {
              type: "paragraph",
              text: "You know the feeling. It's late, your thumb is on autopilot, and a post stops you cold: a screenshot of someone earning real money, with a caption that says 'AI is changing everything — you just have to start.' Hope, suspicion, and a quiet 'why not me?' rise up. Then you keep scrolling and nothing changes. This course exists to interrupt that pattern.",
            },
            {
              type: "quote",
              text: "James was 27 — a job he didn't hate, a mid-range Android, no laptop, no savings. He opened ChatGPT for the first time, typed something clumsy, and got a surprisingly good result. By Wednesday he had his first paid client: $120 for a month of captions. Six months later he was earning $700 a month, working evenings only.",
            },
            {
              type: "paragraph",
              text: "James is not exceptional. He read something, tried something, and kept going when it felt slow. This course gives you the same starting point — minus two hours of confused Googling.",
            },
            {
              type: "heading",
              text: "What this course will (and won't) do",
            },
            {
              type: "list",
              items: [
                "WILL: give you a plain-English explanation of what AI actually does for you.",
                "WILL: show five proven ways to make $500+ a month using only free tools.",
                "WILL: give you step-by-step scripts to find clients, pitch them, and get paid.",
                "WON'T: sell you a get-rich-quick scheme — those don't exist.",
                "WON'T: require any technical skill, a big following, or money for ads.",
              ],
            },
            {
              type: "callout",
              text: "Honest promise: this won't make you millions. It gives you a clear, honest, step-by-step starting point. What you earn depends on how consistently you apply it.",
            },
          ],
          takeaways: [
            "Watching other people win changes nothing — starting does.",
            "Real beginners earn $500–$700/month with consistency, not luck.",
            "This is a step-by-step system, not hype or motivation.",
          ],
        },
        {
          id: "m1-l2",
          title: "AI in plain English — three things it does for your bank account",
          summary: "It writes, it researches, it plans. That's the whole business.",
          minutes: 8,
          banner: illoAiIntern,
          blocks: [
            {
              type: "paragraph",
              text: "AI is a computer program you talk to in plain, everyday language — and it talks back with genuinely useful results. You don't program it. You don't need to understand how it works. Think of it like a microwave: you don't understand the electromagnetic waves, you just press buttons and eat.",
            },
            {
              type: "quote",
              text: "Sarah, 24, typed: 'Write me 5 Instagram captions for a hair salon called Glam Roots. Make them fun and welcoming.' Eleven seconds later the screen filled with five polished captions. 'Wait,' she said to no one, 'people actually pay for this?' Yes — $50 to $300 a month. She had her first client four days later.",
            },
            {
              type: "heading",
              text: "The three things AI does for money",
            },
            {
              type: "list",
              items: [
                "It writes — captions, emails, product descriptions, blog posts, cover letters. A copywriter charges $50–$500 per piece; AI drafts it in minutes.",
                "It researches — the five biggest problems restaurant owners face, a 30-day content plan for a beauty brand — mapped out before your tea goes cold.",
                "It plans — proposals, content calendars, pitch strategies, pricing structures. You bring the goal; AI builds the roadmap.",
              ],
            },
            {
              type: "image",
              src: illoAiIntern,
              caption: "Think of AI as a brilliant, tireless intern. You're still the boss — you direct the work.",
            },
            {
              type: "paragraph",
              text: "The business model is simple: small businesses need content constantly but have no time to create it. You use AI to produce high-quality work in minutes. They pay you for the result — they don't need to know how fast you made it.",
            },
          ],
          takeaways: [
            "AI writes, researches, and plans — those are your sellable services.",
            "You're the boss; AI is the intern that does the heavy lifting.",
            "Clients pay for the result, not the speed.",
          ],
        },
        {
          id: "m1-l3",
          title: "What AI can't do + your free phone-only starter kit",
          summary: "Set honest limits, then set up everything in 15 minutes.",
          minutes: 7,
          blocks: [
            {
              type: "heading",
              text: "Be honest about the limits",
            },
            {
              type: "list",
              items: [
                "AI can't replace your judgment — it gives excellent drafts; you decide what's good.",
                "AI occasionally gets facts wrong — verify anything with statistics before sending.",
                "AI sounds generic when you're lazy with prompts — Module 3 fixes this completely.",
                "AI can't find clients for you — Module 4 gives you the exact scripts.",
              ],
            },
            {
              type: "paragraph",
              text: "No laptop? No problem. ChatGPT has a mobile app, Claude works in your mobile browser, and Google Docs, Canva and WhatsApp Business all run on a phone. You need nothing you don't already have.",
            },
            {
              type: "heading",
              text: "Your complete free starter kit",
            },
            {
              type: "list",
              items: [
                "ChatGPT (chat.openai.com) — your main AI writing engine. Free tier is enough.",
                "Claude (claude.ai) — better for longer, nuanced writing. Free.",
                "Canva (canva.com) — design portfolio samples and digital products. Free.",
                "Google Docs — deliver work to clients cleanly. Free.",
                "WhatsApp Business — professional client communication. Free.",
              ],
            },
            {
              type: "callout",
              text: "Total setup cost: $0. Setup time: about 15 minutes. What isn't simple is the discipline of showing up when it feels slow — that's the human part, and it's yours.",
            },
          ],
          takeaways: [
            "AI has real limits — you supply judgment, fact-checking, and client hunting.",
            "You can run this entire hustle from a phone.",
            "The whole toolkit is free and takes 15 minutes to set up.",
          ],
        },
      ],
      quiz: {
        id: "m1-quiz",
        title: "Quiz · AI fundamentals",
        passMark: 70,
        questions: [
          {
            id: "m1-q1",
            prompt: "What are the three things AI does that create income?",
            options: [
              "It codes, it hacks, it invests",
              "It writes, it researches, it plans",
              "It designs, it prints, it ships",
              "It manages, it hires, it fires",
            ],
            answer: 1,
            explanation: "Writing, research, and planning are the sellable services at the heart of every AI hustle in this course.",
          },
          {
            id: "m1-q2",
            prompt: "Which of these can AI NOT do for you?",
            options: [
              "Draft a caption in seconds",
              "Find and close clients for you",
              "Research a niche's biggest problems",
              "Outline a 30-day content plan",
            ],
            answer: 1,
            explanation: "AI can't find clients — Module 4 gives you the exact outreach scripts for that.",
          },
          {
            id: "m1-q3",
            prompt: "What is the total cost and setup time for the starter kit?",
            options: [
              "$50 and 2 hours",
              "$0 and about 15 minutes",
              "$20/month and one day",
              "A laptop and a week",
            ],
            answer: 1,
            explanation: "The whole kit (ChatGPT, Claude, Canva, Docs, WhatsApp Business) is free and runs from your phone.",
          },
          {
            id: "m1-q4",
            prompt: "Why do clients happily pay you for AI-assisted work?",
            options: [
              "Because they can't use AI themselves",
              "They pay for the result and don't care how fast you made it",
              "Because you keep the AI a secret",
              "Because AI work is always cheaper",
            ],
            answer: 1,
            explanation: "Clients buy the outcome — polished content delivered fast. Your speed is your advantage, not a secret.",
          },
        ],
      },
    },

    // ───────────────────────── MODULE 2 ─────────────────────────
    {
      id: "m2",
      title: "Module 2 · The $500 Menu",
      overview:
        "Five real, beginner-tested ways to make $500+ a month — each with an honest timeline, income range, and the warning most guides leave out. Then you make the single most important decision: pick one.",
      lessons: [
        {
          id: "m2-l1",
          title: "Why the buffet approach kills beginners",
          summary: "Dabbling in three hustles at once earns you zero.",
          minutes: 5,
          banner: illo500Menu,
          blocks: [
            {
              type: "paragraph",
              text: "Here's the move that kills most beginners before they start: they read a list of ideas, get excited about three, dabble in all three for a week, and three weeks later conclude 'AI doesn't work.' AI worked fine. The problem was the buffet approach.",
            },
            {
              type: "image",
              src: illo500Menu,
              caption: "Read all five. Then choose exactly one. That commitment is the whole strategy.",
            },
            {
              type: "callout",
              text: "Every successful freelancer started by being excellent at one specific thing. Add income streams later. For now, master one.",
            },
          ],
          takeaways: [
            "Chasing several hustles at once produces zero income.",
            "Read all five options, then commit to exactly one.",
            "Focus is the strategy, not a limitation.",
          ],
        },
        {
          id: "m2-l2",
          title: "The five proven hustles",
          summary: "Ranked by how fast you'll see real money.",
          minutes: 10,
          blocks: [
            {
              type: "heading",
              text: "1 · AI content writing for small businesses",
            },
            {
              type: "paragraph",
              text: "Time to first payment: 3–5 days. Monthly range: $300–$1,500. Businesses need constant content and have no time. Offer caption packages (10/20/30 posts), content calendars, and short blog posts. Beginner rates: $15–$30 for a 5-post starter, $60–$130 for a 20-post monthly package.",
            },
            {
              type: "quote",
              text: "Marcus noticed a restaurant he loved posted once every two weeks with weak captions. He made ten polished ones in 23 minutes and sent them free on WhatsApp. The owner called back in 40 minutes: 'How much for a full month?' He charged $130. By Month 3 he had four clients and stopped worrying about rent.",
            },
            {
              type: "heading",
              text: "2 · AI email copywriting",
            },
            {
              type: "paragraph",
              text: "Time to first payment: 5–7 days. Monthly range: $400–$2,000. Every online business needs email; most do it badly or not at all. Offer welcome sequences ($80–$200), monthly newsletters ($100–$300 retainer), and launch campaigns ($150–$400). One campaign takes about two hours.",
            },
            {
              type: "heading",
              text: "3 · AI resume & LinkedIn rewriting",
            },
            {
              type: "paragraph",
              text: "Time to first payment: 1–3 days — the fastest hustle. The pain is immediate and personal: someone needs a job and will pay $25–$50 today. Laura, a teacher with no HR background, joined three job-seeker WhatsApp groups, offered $25 rewrites, and was fully booked in four days.",
            },
            {
              type: "heading",
              text: "4 · Selling AI-made digital products",
            },
            {
              type: "paragraph",
              text: "Time to first payment: 7–14 days, then passive. Create once — a guide, a template pack, a prompt collection — and sell repeatedly. One creator's 'genuinely ugly' 11-page PDF, priced at $7, made $987 in seven days by helping people in Reddit communities. Passive income is real; it just starts slowly.",
            },
            {
              type: "heading",
              text: "5 · Social media management with AI",
            },
            {
              type: "paragraph",
              text: "Time to first payment: 5–10 days. Monthly range: $300–$1,200. Become a business's social media person: produce a full month of content in about two hours, then schedule with free tools. Full management runs $100–$300/month per client.",
            },
            {
              type: "callout",
              text: "The honest warning that runs through all five: you don't win by being the cheapest — you win by being the fastest. Deliver polished work within 24 hours and clients won't leave you.",
            },
          ],
          takeaways: [
            "Resume rewriting pays fastest; digital products pay most passively.",
            "Every hustle uses free AI tools and beginner-friendly rates.",
            "Speed + quality is your entire competitive advantage.",
          ],
        },
        {
          id: "m2-l3",
          title: "Pick one — right now",
          summary: "The single most important decision in the course.",
          minutes: 4,
          blocks: [
            {
              type: "paragraph",
              text: "You've read all five. Now ask yourself three questions and choose.",
            },
            {
              type: "list",
              items: [
                "Which hustle connects to something I already do, even a little?",
                "Which can I begin today, with zero money and the tools I have?",
                "Which will I still want to do in 60 days — not just this week?",
              ],
            },
            {
              type: "callout",
              text: "Write your chosen hustle down right now. This is not a limitation — it is the entire strategy.",
            },
          ],
          takeaways: [
            "Choose based on fit, immediacy, and staying power.",
            "Writing the choice down makes it a commitment.",
            "One hustle mastered beats five hustles dabbled.",
          ],
        },
      ],
      quiz: {
        id: "m2-quiz",
        title: "Quiz · The $500 Menu",
        passMark: 70,
        questions: [
          {
            id: "m2-q1",
            prompt: "Why does the 'buffet approach' fail beginners?",
            options: [
              "AI can only do one thing at a time",
              "Dabbling in several hustles at once produces no real progress or income",
              "Clients only hire specialists with certificates",
              "Free tools limit you to one hustle",
            ],
            answer: 1,
            explanation: "Spreading effort across three hustles means none gets enough to earn. Commit to one.",
          },
          {
            id: "m2-q2",
            prompt: "Which hustle typically pays FASTEST (first payment in 1–3 days)?",
            options: [
              "Selling digital products",
              "Resume & LinkedIn rewriting",
              "Email copywriting",
              "Social media management",
            ],
            answer: 1,
            explanation: "Resume rewriting solves an urgent, personal pain — people pay today.",
          },
          {
            id: "m2-q3",
            prompt: "According to the honest warning, how do you win against competitors?",
            options: [
              "By charging the lowest price",
              "By being the fastest to deliver polished work",
              "By having the biggest following",
              "By working for free first",
            ],
            answer: 1,
            explanation: "Speed combined with quality — 24-hour delivery — is your competitive advantage.",
          },
          {
            id: "m2-q4",
            prompt: "What makes selling digital products different from the service hustles?",
            options: [
              "It's illegal to use AI for it",
              "You create once and sell repeatedly — it can become passive income",
              "It requires a large team",
              "It never makes real money",
            ],
            answer: 1,
            explanation: "Trade your time once, then keep selling — but promotion is the real work.",
          },
        ],
      },
    },

    // ───────────────────────── MODULE 3 ─────────────────────────
    {
      id: "m3",
      title: "Module 3 · Stop Typing Garbage, Get Gold",
      overview:
        "The exact way to talk to AI so it stops disappointing you. Learn the RTCF formula, the refinement loop, the 2-minute polish checklist, and five prompts to save forever.",
      lessons: [
        {
          id: "m3-l1",
          title: "The RTCF formula — memorize this",
          summary: "Role, Task, Context, Format: the base of every great prompt.",
          minutes: 9,
          banner: illoRtcf,
          blocks: [
            {
              type: "paragraph",
              text: "Nobody casually typed a vague request and got something client-ready. The difference between 'this is exactly what I wanted' and quietly closing the tab is not luck or talent — it's knowing how to ask.",
            },
            {
              type: "image",
              src: illoRtcf,
              caption: "The lazy prompt gives you generic filler. The RTCF prompt gives you work a client will pay for.",
            },
            {
              type: "heading",
              text: "R — Role",
            },
            {
              type: "paragraph",
              text: "Before you tell AI what to do, tell it who to be. 'Act as a professional email copywriter…' changes everything that follows. Give AI a role first, every single time.",
            },
            {
              type: "heading",
              text: "T — Task",
            },
            {
              type: "paragraph",
              text: "Be ruthlessly specific. 'Write a 4-email welcome sequence' is a task. 'Write something good for my client' is a wish — and AI can't deliver wishes.",
            },
            {
              type: "heading",
              text: "C — Context",
            },
            {
              type: "paragraph",
              text: "This is where beginners lose the most quality. Who is the business, who is their customer, what's the brand personality? One sentence of rich context beats ten sentences of vague instruction.",
            },
            {
              type: "heading",
              text: "F — Format",
            },
            {
              type: "paragraph",
              text: "Tell AI exactly how to package the output: length, structure, what to include, what to avoid. Specificity in format means less editing and faster delivery.",
            },
            {
              type: "callout",
              text: "Full RTCF example: 'Act as a professional email copywriter. Write a 3-email welcome sequence for SugarDust, a small online bakery selling custom celebration cakes to women aged 25–45. Brand: warm, celebratory, personal. Each email under 250 words, one CTA each.'",
            },
          ],
          takeaways: [
            "Great prompts have a Role, a Task, Context, and a Format.",
            "Specificity is the entire difference between garbage and gold.",
            "Rich context is worth more than long instructions.",
          ],
        },
        {
          id: "m3-l2",
          title: "The refinement loop + 2-minute polish checklist",
          summary: "A first draft isn't a finished product.",
          minutes: 7,
          blocks: [
            {
              type: "paragraph",
              text: "AI gives you a first draft, not a finished product. Two or three rounds of refinement transform decent output into something a client is genuinely impressed by.",
            },
            {
              type: "quote",
              text: "A client told Daniel: 'It's good. But it doesn't quite sound like us.' He added one line to his next prompt — 'Match the brand's tone exactly. Here are three of their best posts: […].' The next delivery landed differently. The client said: 'This is perfect. Do you do email too?' One prompt upgrade, one new service, one bigger retainer.",
            },
            {
              type: "heading",
              text: "Refinement prompts to use after your first draft",
            },
            {
              type: "list",
              items: [
                "'Make this more conversational and less formal.'",
                "'Remove any sentence that could apply to any business. Make every line specific.'",
                "'Read this as if you're the customer. Rewrite anything that sounds robotic.'",
              ],
            },
            {
              type: "heading",
              text: "The 2-minute polish checklist",
            },
            {
              type: "list",
              items: [
                "Read it out loud. If you stumble over a sentence, rewrite it.",
                "Cut anything generic that could apply to any business.",
                "Check every fact and number — AI occasionally invents statistics.",
                "Confirm the tone matches the client's brand.",
                "Check the call to action — every piece needs exactly one clear direction.",
              ],
            },
            {
              type: "callout",
              text: "Two minutes per piece. Skipping it is how you lose clients. Doing it consistently is how you build a reputation.",
            },
          ],
          takeaways: [
            "Refine in 2–3 rounds — the first draft is raw material.",
            "Feeding AI real brand examples makes output sound authentic.",
            "The 2-minute checklist protects your reputation on every delivery.",
          ],
        },
        {
          id: "m3-l3",
          title: "Five prompts to save right now",
          summary: "Copy-paste templates for your prompt library.",
          minutes: 6,
          blocks: [
            {
              type: "list",
              items: [
                "Captions: 'Act as a social media copywriter. Write [n] Instagram captions for [business], a [type] targeting [audience]. Voice: [2–3 words]. Max [words] each, [n] emojis, end with a CTA to [action], add [n] hashtags.'",
                "Welcome emails: 'Act as an expert email copywriter. Write a [n]-email welcome sequence for [business] selling [product] to [customer]. Each under [words], one CTA each. Emails cover: [list].'",
                "Resume rewrite: 'Act as a professional resume writer. Rewrite this to be achievement-focused with strong action verbs; quantify results; keep all facts. Original: [paste].'",
                "First pitch: 'Act as a freelance consultant. Write a <100-word outreach to a [business] offering [service]. Lead with one specific observation, end with a low-risk offer.'",
                "Product outline: 'Act as an expert in [topic]. Outline a beginner's guide titled [title]: intro, 5 chapters (3 points each), bonus, conclusion with action steps. Conversational tone.'",
              ],
            },
            {
              type: "callout",
              text: "Save these in a Google Doc called 'My Prompt Library.' Every new project starts by grabbing your best tool.",
            },
          ],
          takeaways: [
            "Keep a reusable prompt library — never start from scratch.",
            "Fill-in-the-blank templates make every project faster.",
            "Your saved prompts are themselves a sellable product later.",
          ],
        },
      ],
      quiz: {
        id: "m3-quiz",
        title: "Quiz · Prompting for gold",
        passMark: 70,
        questions: [
          {
            id: "m3-q1",
            prompt: "What does RTCF stand for?",
            options: [
              "Read, Type, Copy, Finish",
              "Role, Task, Context, Format",
              "Research, Test, Create, Fix",
              "Refine, Trim, Check, File",
            ],
            answer: 1,
            explanation: "Role, Task, Context, Format — the four-part structure of every great prompt.",
          },
          {
            id: "m3-q2",
            prompt: "Where do beginners most often lose output quality?",
            options: [
              "By giving too much context",
              "By skipping context — not telling AI about the business and customer",
              "By choosing the wrong AI model",
              "By writing too many emojis",
            ],
            answer: 1,
            explanation: "Context transforms generic content into targeted material. One rich sentence beats ten vague ones.",
          },
          {
            id: "m3-q3",
            prompt: "What should you do with an AI first draft before sending it to a client?",
            options: [
              "Send it immediately to be fast",
              "Run the 2-minute polish checklist and refine it",
              "Rewrite it entirely from scratch",
              "Add more hashtags",
            ],
            answer: 1,
            explanation: "A first draft is raw material — refine and run the checklist to protect your reputation.",
          },
        ],
      },
    },

    // ───────────────────────── MODULE 4 ─────────────────────────
    {
      id: "m4",
      title: "Module 4 · Finding Clients Without Being Cringe",
      overview:
        "Nobody has to spam strangers. Learn the three trust triggers, where your clients actually are, how to build a portfolio with zero clients, and the word-for-word pitch that gets replies.",
      lessons: [
        {
          id: "m4-l1",
          title: "The three trust triggers",
          summary: "Proof, specificity, low risk — the psychology of yes.",
          minutes: 6,
          banner: illoClients,
          blocks: [
            {
              type: "paragraph",
              text: "When you picture 'getting clients,' you probably imagine 200 identical DMs and getting ghosted. That's spam, and it doesn't work. There's a human alternative: show up where your clients already are, be genuinely useful, and let the offer emerge naturally.",
            },
            {
              type: "heading",
              text: "The three trust triggers that make someone say yes",
            },
            {
              type: "list",
              items: [
                "Proof — 'I can see this person has done this before, for someone like me.'",
                "Specificity — 'They clearly understand MY business, not just businesses in general.'",
                "Low risk — 'The first step doesn't cost me much. I can try this without betting everything.'",
              ],
            },
            {
              type: "image",
              src: illoClients,
              caption: "Every pitch that gets a reply activates at least two of the three triggers.",
            },
            {
              type: "quote",
              text: "Rachel sent 'Hi, I'm a social media manager, my rates are affordable, DM me' to 40 businesses: 0 replies. She sent a warm, specific note noticing one business's packaging and offering 3 free sample captions to 8 businesses: 3 replies, two became paying clients.",
            },
          ],
          takeaways: [
            "Spam misses all three triggers; good pitches hit at least two.",
            "Proof, specificity, and low risk are what earn a 'yes.'",
            "Being useful first beats selling first.",
          ],
        },
        {
          id: "m4-l2",
          title: "Where your clients are + a portfolio with zero clients",
          summary: "Solve the chicken-and-egg problem this afternoon.",
          minutes: 7,
          blocks: [
            {
              type: "heading",
              text: "Where your clients actually are",
            },
            {
              type: "list",
              items: [
                "Content / social media: Facebook groups for local business owners, Instagram, WhatsApp trader groups, X (search owners complaining they have no time to post).",
                "Resume / LinkedIn: WhatsApp & Telegram job-seeker groups, LinkedIn comments, alumni groups, Reddit (r/jobs, r/resumes, r/careerguidance).",
                "Digital products: topic-based Facebook groups, relevant Reddit communities, your own WhatsApp status, Quora answers.",
              ],
            },
            {
              type: "heading",
              text: "Build a portfolio with zero clients",
            },
            {
              type: "paragraph",
              text: "No portfolio without a client, no client without a portfolio? Create speculative samples. Pick three real businesses, use your RTCF formula to make sample work as if they were your client, polish with the 2-minute checklist, and put it all in one Google Doc titled 'Portfolio — [Your Name].' The work is real; the client relationship isn't. Nobody needs to know the difference.",
            },
            {
              type: "callout",
              text: "You can have a professional portfolio built this afternoon. The work speaks for itself.",
            },
          ],
          takeaways: [
            "Go where your specific clients already gather and be helpful.",
            "Speculative samples solve the no-portfolio problem instantly.",
            "Three polished samples are enough to start pitching.",
          ],
        },
        {
          id: "m4-l3",
          title: "The pitch that gets replies + handling pushback",
          summary: "A word-for-word template plus the referral question.",
          minutes: 8,
          blocks: [
            {
              type: "heading",
              text: "The four-part pitch structure",
            },
            {
              type: "list",
              items: [
                "One genuine, specific observation about their business.",
                "One specific problem you noticed (makes them feel understood, not sold to).",
                "One concrete thing you can offer to fix it.",
                "A low-risk first step that takes the big decision off the table.",
              ],
            },
            {
              type: "callout",
              text: "Word-for-word: 'Hi [Name]! I was going through your [platform] — [specific observation]. I noticed [specific gap]. I help [type of business] with [service]. I'd love to send you 3 free samples — no commitment. Would that be okay?' That last line is very hard to say no to.",
            },
            {
              type: "heading",
              text: "When they push back",
            },
            {
              type: "list",
              items: [
                "'How much do you charge?' → 'It depends on what you need! Can I send a couple of free samples first, so you see the quality before we talk numbers?'",
                "'I'll think about it.' → 'Of course! Let me send those samples now so you have something concrete while you decide.' Then deliver within 24 hours.",
                "'We already have someone.' → 'That's great! Out of curiosity, are you completely happy, or is there anything you'd love to improve?'",
              ],
            },
            {
              type: "heading",
              text: "The referral question that multiplies clients",
            },
            {
              type: "paragraph",
              text: "After every successful delivery: 'I'm so glad the work landed well. Quick question — do you know anyone else who might benefit from this kind of help?' One happy client who tells three people is worth more than 200 cold pitches. Ask consistently, after every delivery, without fail.",
            },
          ],
          takeaways: [
            "Pitch like a helpful note, not a sales blast.",
            "Objections are usually interest, not rejection — respond with free value.",
            "Ask for referrals after every delivery to compound your client list.",
          ],
        },
      ],
      quiz: {
        id: "m4-quiz",
        title: "Quiz · Finding clients",
        passMark: 70,
        questions: [
          {
            id: "m4-q1",
            prompt: "What are the three trust triggers that make someone say yes?",
            options: [
              "Price, urgency, scarcity",
              "Proof, specificity, low risk",
              "Fame, followers, ads",
              "Speed, discount, guarantee",
            ],
            answer: 1,
            explanation: "Proof, specificity, and low risk — every effective pitch activates at least two.",
          },
          {
            id: "m4-q2",
            prompt: "How do you build a portfolio when you have zero clients?",
            options: [
              "Wait until someone hires you",
              "Create speculative samples for real businesses using RTCF",
              "Buy a template pack online",
              "Copy another freelancer's work",
            ],
            answer: 1,
            explanation: "Make real sample work for real businesses as if they were clients, then polish and collect it.",
          },
          {
            id: "m4-q3",
            prompt: "When a prospect says 'How much do you charge?' before seeing your work, you should:",
            options: [
              "Give your lowest price immediately",
              "Offer free samples first so they see quality before talking numbers",
              "Refuse to answer",
              "Double your price to seem premium",
            ],
            answer: 1,
            explanation: "Never lead with a number before they've seen your value — send samples first.",
          },
          {
            id: "m4-q4",
            prompt: "When should you ask for referrals?",
            options: [
              "Never — it seems desperate",
              "After every successful delivery, consistently",
              "Only when you're out of clients",
              "Before you've done any work",
            ],
            answer: 1,
            explanation: "One happy client referring three people beats 200 cold pitches — ask every time.",
          },
        ],
      },
    },

    // ───────────────────────── MODULE 5 ─────────────────────────
    {
      id: "m5",
      title: "Module 5 · The First 30 Days",
      overview:
        "What $500 a month actually looks like, lived week by week — including the slow, silent stretch nobody talks about. Plus the 45-minute daily routine and exactly when to raise your prices.",
      lessons: [
        {
          id: "m5-l1",
          title: "The math that makes $500 real + week by week",
          summary: "Fewer clients than you think — served better than they expect.",
          minutes: 9,
          banner: illo30Days,
          blocks: [
            {
              type: "heading",
              text: "The math",
            },
            {
              type: "list",
              items: [
                "5 content clients × $100 = $500",
                "3 email retainers × $150 = $450+",
                "10 resumes × $40 = $400",
                "70 digital sales × $7 = $490",
              ],
            },
            {
              type: "paragraph",
              text: "None of these require a viral moment or 10,000 followers. You need fewer clients than you think — but you need to serve them so well that they stay, refer, and upgrade.",
            },
            {
              type: "image",
              src: illo30Days,
              caption: "Week 1 builds the foundation. The paying weeks come only if you're still there.",
            },
            {
              type: "heading",
              text: "Week by week",
            },
            {
              type: "list",
              items: [
                "Week 1 — Build the foundation. Revenue: $0. Set up tools, build your prompt library, create 3 portfolio samples, write your pitch, join 2–3 communities, send your first 3 pitches.",
                "Week 2 — Start the engine. Send 5–10 personalized pitches daily, respond within 2 hours, deliver samples within 24 hours. Goal: 1 paying client.",
                "Week 3 — Deliver and earn ($150–$250). Over-deliver, ask for adjustments, testimonials, and referrals — and keep pitching 5/day.",
                "Week 4 — Build systems. Batch your work, save templates, start a digital product, and price your next client 20% higher.",
              ],
            },
            {
              type: "quote",
              text: "Kevin had a 7 AM job and two kids under five — 45 minutes most evenings. Week 1 felt impossibly slow; nobody replied. He almost quit on Day 5. Day 11: first reply. Day 14: first paying client, $150. 'Week 1 isn't supposed to make you money. It's supposed to make you ready for Week 2.'",
            },
          ],
          takeaways: [
            "$500 needs a handful of well-served clients, not a big audience.",
            "Week 1 earns $0 by design — it makes you ready.",
            "The reply always comes, but only if you're still sending.",
          ],
        },
        {
          id: "m5-l2",
          title: "The 45-minute daily routine",
          summary: "Learn, create, pitch, follow up — every day.",
          minutes: 5,
          blocks: [
            {
              type: "list",
              items: [
                "10 min — LEARN: one new prompt or skill improvement.",
                "15 min — CREATE: client work or a page of your digital product.",
                "15 min — PITCH: 3–5 personalized outreach messages.",
                "5 min — FOLLOW UP: check replies, update clients.",
              ],
            },
            {
              type: "callout",
              text: "Do this for 30 days and that's 22.5 hours of focused work — more than enough to land clients, build momentum, and prove to yourself this is real.",
            },
            {
              type: "paragraph",
              text: "The mindset shift that saves Week 2: if you send 30 pitches and get 3 replies, that's not failure — that's the 10% industry average for personalized outreach. Stop thinking 'why aren't they responding?' Start thinking 'I need to send 10 more to find the one who will.'",
            },
          ],
          takeaways: [
            "45 focused minutes a day beats random multi-hour bursts.",
            "Sales is a volume game early — keep sending.",
            "A 10% reply rate is normal, not failure.",
          ],
        },
        {
          id: "m5-l3",
          title: "When to raise your prices",
          summary: "Raising rates is professional, not greedy.",
          minutes: 4,
          blocks: [
            {
              type: "list",
              items: [
                "After 3 positive testimonials — raise your rate by 25%.",
                "When you're turning down clients because you're too busy — raise by 30–40%.",
                "After 3 months at the same rate with no pushback — raise automatically by 15%.",
              ],
            },
            {
              type: "callout",
              text: "Raising prices is not greedy — it's professional. The clients worth keeping will understand. Most won't even notice.",
            },
          ],
          takeaways: [
            "Testimonials and demand are your signals to raise rates.",
            "Regular small increases keep your pricing healthy.",
            "The right clients respect a professional price.",
          ],
        },
      ],
      quiz: {
        id: "m5-quiz",
        title: "Quiz · The first 30 days",
        passMark: 70,
        questions: [
          {
            id: "m5-q1",
            prompt: "What is Week 1's expected revenue and purpose?",
            options: [
              "$500 — earn as much as possible",
              "$0 — build the foundation and get ready",
              "$150 — land three clients",
              "$1,000 — go viral",
            ],
            answer: 1,
            explanation: "Week 1 earns $0 by design; it sets up tools, portfolio, pitch, and communities.",
          },
          {
            id: "m5-q2",
            prompt: "What is the 45-minute daily routine?",
            options: [
              "Scroll, like, comment, repeat",
              "Learn, create, pitch, follow up",
              "Email, call, meet, invoice",
              "Design, print, ship, rest",
            ],
            answer: 1,
            explanation: "10 min learn, 15 min create, 15 min pitch, 5 min follow up — 30 days of that is 22.5 focused hours.",
          },
          {
            id: "m5-q3",
            prompt: "If you send 30 personalized pitches and get 3 replies, that is:",
            options: [
              "A failure — quit the hustle",
              "The normal ~10% reply rate — keep sending",
              "A sign your service is bad",
              "Proof AI doesn't work",
            ],
            answer: 1,
            explanation: "10% is the industry average for personalized cold outreach. Volume finds the yes.",
          },
        ],
      },
    },

    // ───────────────────────── MODULE 6 ─────────────────────────
    {
      id: "m6",
      title: "Module 6 · Pricing, Boundaries & Not Getting Ripped Off",
      overview:
        "The business basics nobody teaches beginners until it's too late: why price signals quality, the five red-flag clients, the one-page agreement that protects you, and how to handle late payment and burnout.",
      lessons: [
        {
          id: "m6-l1",
          title: "Price signals quality",
          summary: "A very low price says something is wrong with the work.",
          minutes: 6,
          blocks: [
            {
              type: "quote",
              text: "Claire charged $5 per resume — fully booked, exhausted, earning ~$40 a week, every client wanting 'one more small change.' Sophie charged $35 for the same quality — fewer clients, no haggling, grateful referrals. 'When I charged $35, people assumed I was good at this. When Claire charged $5, people assumed something was wrong with the work.' Claire raised to $30; not a single client left.",
            },
            {
              type: "heading",
              text: "Beginner starting rates (adjust for your market)",
            },
            {
              type: "list",
              items: [
                "Social media captions (10 posts): $30–$60",
                "Monthly content package (20 posts): $80–$150",
                "Welcome email sequence (3 emails): $60–$150",
                "Resume rewrite: $25–$50",
                "Blog post (600–900 words): $25–$50 each",
                "Social media management (full service): $100–$250/month",
              ],
            },
            {
              type: "callout",
              text: "A very low price doesn't say 'great deal' — it says 'this person doesn't value their work,' and by extension, neither should you.",
            },
          ],
          takeaways: [
            "Price is a quality signal — too low repels good clients.",
            "Start from real beginner ranges, then raise with experience.",
            "Cheap clients are often the most demanding.",
          ],
        },
        {
          id: "m6-l2",
          title: "Five red flags + the one-page agreement",
          summary: "Spot nightmare clients before you start.",
          minutes: 7,
          blocks: [
            {
              type: "list",
              items: [
                "'Do this for free first, then we'll discuss payment.' → They want free work. Offer a small paid starter instead.",
                "Aggressive haggling before seeing a sample. → Price is their only filter; they'll be the most demanding.",
                "'I need this very urgently' with no brief. → They haven't thought it through; ask for a brief first.",
                "They expect unlimited revisions as standard. → State: 'one round included; extra rounds are [rate].'",
                "Rude or dismissive in the first message. → This is them at their best. Trust that instinct.",
              ],
            },
            {
              type: "heading",
              text: "The one-page agreement that protects you",
            },
            {
              type: "paragraph",
              text: "No lawyer needed. State: Service, Deliverables, Timeline, Price, Payment Terms (e.g. 50% before, 50% on delivery), and Revisions ('one round included; additional [rate] each'). Send by email or WhatsApp and ask them to reply 'Confirmed' before you begin. That reply is your agreement — simple, clear, enforceable.",
            },
            {
              type: "callout",
              text: "One demanding client without boundaries will consume your entire week. Set expectations from Day 1.",
            },
          ],
          takeaways: [
            "Red-flag behavior in the first message predicts the whole relationship.",
            "A one-page agreement prevents most freelance disputes.",
            "Cap revisions up front to protect your time.",
          ],
        },
        {
          id: "m6-l3",
          title: "Late payment scripts + avoiding burnout",
          summary: "Exactly what to say, and how to last twelve months.",
          minutes: 5,
          blocks: [
            {
              type: "heading",
              text: "When they don't pay",
            },
            {
              type: "list",
              items: [
                "Friendly follow-up: 'Hi [Name], just a friendly follow-up on the invoice for [service] sent [date]. The total of [amount] was due on [date] — let me know if I can help process it.'",
                "After 3 days, shorter: 'Hi [Name], following up on the outstanding invoice for [service]. Please let me know when I can expect this.'",
                "Still nothing? Pause all work. Never deliver new work to a client who hasn't paid for old work. Ever.",
              ],
            },
            {
              type: "heading",
              text: "Preventing burnout",
            },
            {
              type: "list",
              items: [
                "Set specific working hours — 45 focused minutes beats random 3-hour sessions.",
                "Take Sundays completely off — no pitching, creating, or checking messages.",
                "Cap your client load — 4–6 clients is enough to hit $500 without burning out.",
                "Never over-promise on timeline — deliver early rather than apologize.",
              ],
            },
            {
              type: "callout",
              text: "Your side hustle is supposed to improve your life, not consume it. A pace you can sustain for twelve months beats one that burns you out in six weeks.",
            },
          ],
          takeaways: [
            "Have ready scripts for late payment and stop work if ignored.",
            "Never deliver new work before old work is paid.",
            "A sustainable pace outperforms a burnout sprint.",
          ],
        },
      ],
      quiz: {
        id: "m6-quiz",
        title: "Quiz · Pricing & boundaries",
        passMark: 70,
        questions: [
          {
            id: "m6-q1",
            prompt: "What does a very low price signal to clients?",
            options: [
              "That you're a great deal",
              "That something may be wrong with the work",
              "That you're a premium expert",
              "Nothing at all",
            ],
            answer: 1,
            explanation: "Price signals quality — too low tells clients you don't value your work, so they won't either.",
          },
          {
            id: "m6-q2",
            prompt: "What protects you from most freelance disputes?",
            options: [
              "A verbal agreement",
              "A simple one-page agreement confirmed with 'Confirmed'",
              "A 20-page legal contract",
              "Trusting the client fully",
            ],
            answer: 1,
            explanation: "A one-page agreement covering scope, price, payment, and revisions — replied 'Confirmed' — is enough.",
          },
          {
            id: "m6-q3",
            prompt: "A client hasn't paid for old work. What do you do about new work?",
            options: [
              "Deliver it anyway to keep them happy",
              "Pause all work until payment arrives",
              "Give a discount",
              "Double your effort",
            ],
            answer: 1,
            explanation: "Never deliver new work to a client who hasn't paid for old work.",
          },
          {
            id: "m6-q4",
            prompt: "What client load lets you hit $500 without burning out?",
            options: [
              "20+ clients",
              "4–6 clients",
              "Exactly 1 client",
              "As many as possible",
            ],
            answer: 1,
            explanation: "Cap at 4–6 clients and take Sundays off — sustainability wins over twelve months.",
          },
        ],
      },
    },

    // ───────────────────────── MODULE 7 ─────────────────────────
    {
      id: "m7",
      title: "Module 7 · From Side Hustle to Income Stream",
      overview:
        "Build something that pays you while you're doing anything else. Understand services vs products, the three products you can build from work you already do, and how to validate and launch.",
      lessons: [
        {
          id: "m7-l1",
          title: "Services vs products",
          summary: "Stop working and services stop paying. Products keep going.",
          minutes: 6,
          banner: illoIncomeStream,
          blocks: [
            {
              type: "paragraph",
              text: "Every freelancer reaches a quiet realization: 'If I stop working for one month, I earn nothing.' You've built a well-paying job that only exists while you're actively doing it. The signal isn't to panic — it's to add a second layer alongside your services.",
            },
            {
              type: "image",
              src: illoIncomeStream,
              caption: "Services fund now. Products build later. The goal is both running together.",
            },
            {
              type: "list",
              items: [
                "Services — you work, you earn; stop working, stop earning. Start in Month 1.",
                "Products — create once, sell forever; income grows independently. Start from Month 2.",
              ],
            },
          ],
          takeaways: [
            "Services alone mean no work equals no income.",
            "Products create income that grows independently of your hours.",
            "Run services first, then layer products on top.",
          ],
        },
        {
          id: "m7-l2",
          title: "Three products from work you already do",
          summary: "Prompt packs, how-to guides, and template collections.",
          minutes: 7,
          blocks: [
            {
              type: "list",
              items: [
                "Prompt pack — you've built a prompt library since Module 3. Package it: '50 Instagram Caption Prompts' ($7–$15), 'AI Resume Prompt Pack' ($10–$20). Time to create: 2–3 hours; time to keep selling: indefinitely.",
                "Beginner how-to guide — teach what you now know to someone two weeks behind you. A 15–30 page guide drafted with AI, formatted in Canva, sold as a PDF.",
                "Template collection — highest value, lowest effort. '30 WhatsApp Broadcast Templates' ($10–$20), '15 Client Pitch Scripts' ($8–$15). Fill-in-the-blank is what buyers love.",
              ],
            },
            {
              type: "quote",
              text: "The 'genuinely ugly' 11-page PDF — black text, white background, priced at $7 — made $987 in seven days. The creator answered questions helpfully in three Reddit communities for three days, then mentioned it almost as a footnote. 'The less it felt like marketing, the more it sold. I helped people. The sales followed the helping.'",
            },
          ],
          takeaways: [
            "Your existing prompts and know-how are ready-made products.",
            "Templates are the highest-value, lowest-effort product.",
            "Helping first, selling second, is what actually sells.",
          ],
        },
        {
          id: "m7-l3",
          title: "Validate, then launch",
          summary: "Three minutes of asking saves three weeks of building.",
          minutes: 6,
          blocks: [
            {
              type: "heading",
              text: "The 2-minute validation method",
            },
            {
              type: "paragraph",
              text: "Post in any community: 'Quick question — if I put together a short guide on [topic], would that be useful? Drop a YES if so.' 5+ YES: build it, you have a confirmed market. Fewer than 5: tweak the concept and try a different community.",
            },
            {
              type: "heading",
              text: "The 5-post launch sequence",
            },
            {
              type: "list",
              items: [
                "Post 1 (Day 1): Share a helpful tip. Zero selling — build goodwill.",
                "Post 2 (Day 3): Name the problem your product solves.",
                "Post 3 (Day 5): Casual mention — 'I put together a short guide because I kept answering the same questions…'",
                "Post 4 (Day 7): Direct post — name, description, price, link.",
                "Post 5 (Day 9): Share an early result or testimonial.",
              ],
            },
            {
              type: "callout",
              text: "Sell on Gumroad, Payhip, your own page, or simply WhatsApp + bank transfer. Repeat the launch cycle in a new community every 2–3 weeks. Each cycle reaches new buyers; each sale compounds.",
            },
          ],
          takeaways: [
            "Validate demand before you build — ask first, build second.",
            "The 5-post sequence sells by helping, not hard-pitching.",
            "Repeating the cycle in new communities compounds sales.",
          ],
        },
      ],
      quiz: {
        id: "m7-quiz",
        title: "Quiz · Building an income stream",
        passMark: 70,
        questions: [
          {
            id: "m7-q1",
            prompt: "What is the key difference between services and products?",
            options: [
              "Services are illegal; products are legal",
              "Services stop paying when you stop working; products can keep selling",
              "Products always earn less than services",
              "There is no real difference",
            ],
            answer: 1,
            explanation: "Services trade time for money; products are created once and can sell forever.",
          },
          {
            id: "m7-q2",
            prompt: "Which is described as the highest-value, lowest-effort product?",
            options: [
              "A full video course",
              "A template collection",
              "A live coaching program",
              "A physical book",
            ],
            answer: 1,
            explanation: "Templates reduce the buyer's work to fill-in-the-blank and are fast to make.",
          },
          {
            id: "m7-q3",
            prompt: "What does the 2-minute validation method save you from?",
            options: [
              "Paying taxes",
              "Spending weeks building a product nobody wants",
              "Learning to prompt",
              "Talking to clients",
            ],
            answer: 1,
            explanation: "Ask the community first; 5+ YES confirms a market before you invest the time.",
          },
        ],
      },
    },
  ],

  challenge: {
    title: "The AI Side Hustle 30",
    intro:
      "A 30-day, come-back-and-check-off challenge built from the course's week-by-week plan and 'Try This Today' actions. Do a little each day, tick it off, and watch your first income appear. Aim for about 45 focused minutes a day.",
    tasks: [
      {
        id: "c1",
        day: "Day 1",
        title: "Set up your free toolkit",
        detail: "Create free accounts for ChatGPT, Claude, and Google Docs on your phone. Total time: about 15 minutes.",
      },
      {
        id: "c2",
        day: "Day 1",
        title: "End the excuse",
        detail: "Write the one story you've told yourself about why you can't start — then write next to it: 'This story ends today.'",
      },
      {
        id: "c3",
        day: "Day 2",
        title: "Choose your one hustle",
        detail: "Pick exactly one of the five hustles and write it at the top of a blank page. Commit — no buffet.",
      },
      {
        id: "c4",
        day: "Days 2-3",
        title: "Build your prompt library",
        detail: "Test 5 RTCF prompts, keep the best 3, and save them in a Google Doc titled 'My Prompt Library.'",
      },
      {
        id: "c5",
        day: "Days 3-4",
        title: "Create 3 portfolio samples",
        detail: "Pick 3 real businesses and make sample work for each with RTCF, polished by the 2-minute checklist.",
      },
      {
        id: "c6",
        day: "Day 5",
        title: "Write your pitch template",
        detail: "Draft your 4-part pitch, read it out loud, remove anything stiff, and save it somewhere easy to copy.",
      },
      {
        id: "c7",
        day: "Day 6",
        title: "Join 2-3 communities",
        detail: "Join Facebook/WhatsApp/Reddit groups where your clients gather. Introduce yourself — no pitching yet.",
      },
      {
        id: "c8",
        day: "Day 7",
        title: "Send your first 3 pitches",
        detail: "Review your portfolio with fresh eyes, then send three personalized pitches. Track every response.",
      },
      {
        id: "c9",
        day: "Days 8-11",
        title: "Pitch daily (5-10/day)",
        detail: "Send 5–10 personalized pitches every day and spend 20 minutes being genuinely helpful in your communities.",
      },
      {
        id: "c10",
        day: "Days 8-14",
        title: "Respond fast, deliver faster",
        detail: "Reply to messages within 2 hours; when asked for samples, deliver within 24 hours — not 3 days.",
      },
      {
        id: "c11",
        day: "Day 14",
        title: "Land your first client",
        detail: "Confirm terms with your first yes and start the work. If it hasn't happened yet, keep sending — the reply comes.",
      },
      {
        id: "c12",
        day: "Days 15-21",
        title: "Over-deliver on your first job",
        detail: "Deliver work noticeably better than expected. Ask 'anything to adjust?' and fix it within 24 hours.",
      },
      {
        id: "c13",
        day: "Day 21",
        title: "Ask for a testimonial",
        detail: "Request a short 2-sentence review from your happy client — proof for your next pitches.",
      },
      {
        id: "c14",
        day: "Day 21",
        title: "Ask the referral question",
        detail: "'Do you know anyone else who might benefit from this kind of help?' Ask after every delivery.",
      },
      {
        id: "c15",
        day: "Days 22-27",
        title: "Set up your one-page agreement",
        detail: "Customize the client agreement template (service, price, payment, revisions) and save it as a Google Doc.",
      },
      {
        id: "c16",
        day: "Days 22-28",
        title: "Run the 45-minute routine daily",
        detail: "10 min learn · 15 min create · 15 min pitch · 5 min follow up. Keep sending even with a client onboard.",
      },
      {
        id: "c17",
        day: "Day 28",
        title: "Raise your next price 20%",
        detail: "Price your next client 20% higher — your track record and testimonial earn the increase.",
      },
      {
        id: "c18",
        day: "Days 28-29",
        title: "Validate a digital product",
        detail: "Post the 2-minute validation question in one community. 5+ YES means build it.",
      },
      {
        id: "c19",
        day: "Day 29",
        title: "Start your first product",
        detail: "Set up a free Gumroad account and write the first 3 pages of your prompt pack, guide, or template set.",
      },
      {
        id: "c20",
        day: "Day 30",
        title: "Plan Month 2",
        detail: "Review your income tracker, set your Month 2 client target, and map how you get to $700.",
      },
    ],
  },
};

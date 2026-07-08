import type { Course } from "./types";
import illoAiStart from "@/assets/course/illo-ai-start.jpg";
import illoAutomation from "@/assets/course/illo-automation.jpg";
import illoIncome from "@/assets/course/illo-income.jpg";
import illoOutreach from "@/assets/course/illo-outreach.jpg";
import illoTools from "@/assets/course/illo-tools.jpg";
import illoChallenge from "@/assets/course/illo-challenge.jpg";

export const aiIncomeBlueprint: Course = {
  slug: "ai-income-blueprint",
  title: "The AI Income Blueprint",
  subtitle: "Build automated revenue streams with LLMs and no-code stacks",
  outcome:
    "By the end, you'll have shipped at least one working AI workflow, priced it, pitched it, and know exactly how to land your first paying client.",
  level: "Intermediate",
  modules: [
    // ───────────────────────── MODULE 1 ─────────────────────────
    {
      id: "m1",
      title: "Module 1 · Foundations of AI Income",
      overview:
        "Understand what actually makes money with AI today, the difference between hype and real assets, and the mindset shift from 'using ChatGPT' to 'building AI products'.",
      lessons: [
        {
          id: "m1-l1",
          title: "What actually earns with AI (and what doesn't)",
          summary: "Separate income-generating AI work from the noise.",
          minutes: 8,
          banner: illoAiStart,
          blocks: [
            {
              type: "paragraph",
              text: "Most people who 'play with ChatGPT' never earn a cent from it. The reason is simple: they use AI as a toy, not as a tool that solves an expensive problem for someone else. Income appears when you point AI at a task a person or business is already paying to get done — and you do it faster, cheaper, or better.",
            },
            {
              type: "heading",
              text: "The three ways AI creates income",
            },
            {
              type: "list",
              items: [
                "Services — you use AI to deliver work clients pay for (content, research, automation setup, design).",
                "Products — you package an AI workflow into something people buy repeatedly (a tool, a template, a subscription).",
                "Leverage — you use AI to do your existing job or business faster, freeing time to earn more.",
              ],
            },
            {
              type: "callout",
              text: "Rule of thumb: if a task is boring, repetitive, and someone already pays for it, that's where AI money lives.",
            },
            {
              type: "image",
              src: illoIncome,
              caption: "Income shows up when AI solves a paid problem — not when it entertains you.",
            },
            {
              type: "heading",
              text: "What doesn't earn (yet)",
            },
            {
              type: "paragraph",
              text: "Generic 'AI content' with no distribution, one-off viral tricks, and 'passive income' schemes that require zero skill all fail for the same reason: no durable value and no buyer. Ignore them. Focus on repeatable work a real customer will pay for again.",
            },
          ],
          takeaways: [
            "AI earns when it solves an expensive, boring, repeatable problem.",
            "The three routes are services, products, and leverage.",
            "Skip hype: no buyer means no income.",
          ],
        },
        {
          id: "m1-l2",
          title: "The operator mindset",
          summary: "Think like a builder, not a consumer of AI tools.",
          minutes: 7,
          blocks: [
            {
              type: "paragraph",
              text: "An operator treats AI as a production layer inside a system they control. Consumers chase the newest model; operators chase the next paying outcome. This lesson rewires how you look at every tool you touch.",
            },
            {
              type: "list",
              items: [
                "Start from the outcome (a paid result), then work backwards to the workflow.",
                "Prefer boring, reliable tools over shiny, unstable ones.",
                "Ship a rough version this week; polish only what customers complain about.",
                "Track what works so you can repeat and sell it.",
              ],
            },
            {
              type: "quote",
              text: "You don't get paid for knowing AI. You get paid for finishing a job with it.",
            },
          ],
          takeaways: [
            "Work backwards from a paid outcome.",
            "Ship rough, then polish only what matters.",
            "Reliability beats novelty for income.",
          ],
        },
        {
          id: "m1-l3",
          title: "Picking your first income lane",
          summary: "Choose one lane so you actually finish.",
          minutes: 6,
          blocks: [
            {
              type: "paragraph",
              text: "Spreading across five ideas guarantees zero income. Pick ONE lane for the next 30 days based on the skill you already have and the buyers you can reach.",
            },
            {
              type: "list",
              items: [
                "Content & marketing automation — for people comfortable with writing and social.",
                "Research & data workflows — for the analytical and detail-oriented.",
                "Customer support / ops automation — for the organised and process-minded.",
                "Design & media generation — for the visually inclined.",
              ],
            },
            {
              type: "callout",
              text: "Commit to one lane before Module 2. You can add lanes after you've earned from the first.",
            },
          ],
          takeaways: [
            "One lane for 30 days beats five ideas forever.",
            "Choose based on existing skill + reachable buyers.",
          ],
        },
      ],
      quiz: {
        id: "m1-quiz",
        title: "Module 1 Quiz · Foundations",
        passMark: 70,
        questions: [
          {
            id: "m1-q1",
            prompt: "When does AI reliably create income?",
            options: [
              "When you use the newest model available",
              "When it solves an expensive, repeatable problem someone pays for",
              "When you post AI content daily",
              "When you buy more AI subscriptions",
            ],
            answer: 1,
            explanation: "Income comes from solving a paid, repeatable problem — not from tools or volume alone.",
          },
          {
            id: "m1-q2",
            prompt: "What best describes the 'operator mindset'?",
            options: [
              "Always using the latest AI model",
              "Chasing viral trends",
              "Treating AI as a production layer aimed at a paid outcome",
              "Avoiding all tools until they're perfect",
            ],
            answer: 2,
            explanation: "Operators build systems around a paid outcome instead of chasing novelty.",
          },
          {
            id: "m1-q3",
            prompt: "How many income lanes should you commit to for the first 30 days?",
            options: ["As many as possible", "Exactly one", "Three", "None — just study"],
            answer: 1,
            explanation: "Focus on one lane so you actually finish and earn.",
          },
          {
            id: "m1-q4",
            prompt: "Which of these is LEAST likely to earn?",
            options: [
              "Automating a boring task a business already pays for",
              "Packaging a workflow clients buy repeatedly",
              "Generic AI content with no audience or buyer",
              "Using AI to do your existing work faster",
            ],
            answer: 2,
            explanation: "No audience and no buyer means no income, no matter how much you post.",
          },
        ],
      },
    },
    // ───────────────────────── MODULE 2 ─────────────────────────
    {
      id: "m2",
      title: "Module 2 · Your AI Toolstack",
      overview:
        "Assemble a lean, reliable stack of AI and no-code tools. Learn which APIs are worth paying for and how to glue them together without writing code.",
      lessons: [
        {
          id: "m2-l1",
          title: "The lean stack: what you actually need",
          summary: "Five tools cover almost every AI workflow.",
          minutes: 9,
          banner: illoTools,
          blocks: [
            {
              type: "paragraph",
              text: "You do not need 40 tools. A profitable operator usually runs on five categories: an LLM, an automation glue, a data store, a trigger source, and a delivery channel. Everything else is optional.",
            },
            {
              type: "list",
              items: [
                "LLM — ChatGPT / Claude / Gemini for the intelligence layer.",
                "Automation glue — Make or Zapier to connect apps with no code.",
                "Data store — Airtable or Google Sheets to hold inputs and outputs.",
                "Trigger — a form, email, webhook, or schedule that starts the workflow.",
                "Delivery — email, a doc, a dashboard, or a chat message the client receives.",
              ],
            },
            {
              type: "image",
              src: illoTools,
              caption: "Pick one tool per category and connect them like building blocks.",
            },
            {
              type: "callout",
              text: "Start free. Only upgrade a tool once a paying client's workflow depends on it.",
            },
          ],
          takeaways: [
            "Five categories cover most workflows.",
            "One tool per category — resist tool-hoarding.",
            "Upgrade only when revenue depends on it.",
          ],
        },
        {
          id: "m2-l2",
          title: "APIs worth paying for",
          summary: "Where to spend and where to stay free.",
          minutes: 7,
          blocks: [
            {
              type: "paragraph",
              text: "Paid API access unlocks automation at scale, but you should only pay once a workflow makes more than it costs. Treat every subscription as a business expense that must earn its keep.",
            },
            {
              type: "list",
              items: [
                "Worth it early: an LLM API key once you automate beyond the chat window.",
                "Worth it soon: your automation glue's paid tier when free task limits block you.",
                "Wait: extra 'AI' SaaS tools promising magic — most duplicate what you already have.",
              ],
            },
            {
              type: "quote",
              text: "A tool that doesn't touch a paying workflow is a hobby expense.",
            },
          ],
          takeaways: [
            "Pay only when a workflow out-earns the cost.",
            "LLM API + automation glue are the first justified spends.",
          ],
        },
        {
          id: "m2-l3",
          title: "Connecting tools without code",
          summary: "Triggers, actions, and the flow of data.",
          minutes: 8,
          banner: illoAutomation,
          blocks: [
            {
              type: "paragraph",
              text: "Every no-code automation is the same shape: a trigger starts it, data flows through steps, an AI step adds intelligence, and an action delivers the result. Once you see this shape, you can build almost anything.",
            },
            {
              type: "list",
              items: [
                "Trigger: 'When a new row is added to this sheet…'",
                "Process: '…send the text to the LLM with this prompt…'",
                "Store: '…save the AI response back to the sheet…'",
                "Deliver: '…and email the result to the client.'",
              ],
            },
            {
              type: "image",
              src: illoAutomation,
              caption: "Trigger → process → store → deliver: the universal automation shape.",
            },
          ],
          takeaways: [
            "Every automation = trigger, process, store, deliver.",
            "Master one pattern and you can build endless variations.",
          ],
        },
      ],
      quiz: {
        id: "m2-quiz",
        title: "Module 2 Quiz · Toolstack",
        passMark: 70,
        questions: [
          {
            id: "m2-q1",
            prompt: "How many tool categories does a lean AI stack need?",
            options: ["Around five", "At least twenty", "Exactly one", "None"],
            answer: 0,
            explanation: "LLM, glue, data store, trigger, delivery — about five categories.",
          },
          {
            id: "m2-q2",
            prompt: "When should you upgrade to a paid tool tier?",
            options: [
              "Immediately, to look professional",
              "Never",
              "Once a paying workflow depends on it",
              "When a competitor does",
            ],
            answer: 2,
          },
          {
            id: "m2-q3",
            prompt: "What is the universal shape of a no-code automation?",
            options: [
              "Trigger → process → store → deliver",
              "Buy → install → forget",
              "Post → wait → hope",
              "Code → compile → deploy",
            ],
            answer: 0,
          },
          {
            id: "m2-q4",
            prompt: "Which spend is justified earliest?",
            options: [
              "A second automation platform",
              "An LLM API key once you automate beyond the chat window",
              "Every new AI SaaS tool released",
              "A premium stock photo library",
            ],
            answer: 1,
          },
        ],
      },
    },
    // ───────────────────────── MODULE 3 ─────────────────────────
    {
      id: "m3",
      title: "Module 3 · Prompts That Produce Revenue",
      overview:
        "Prompting is the skill that turns a generic model into a reliable worker. Learn frameworks that produce consistent, sellable output every time.",
      lessons: [
        {
          id: "m3-l1",
          title: "The anatomy of a revenue prompt",
          summary: "Role, context, task, format, constraints.",
          minutes: 8,
          banner: illoAiStart,
          blocks: [
            {
              type: "paragraph",
              text: "A revenue prompt is not a question — it's a job spec. When you give the model a role, context, a clear task, an output format, and constraints, you get output you can actually hand to a client.",
            },
            {
              type: "list",
              items: [
                "Role: 'You are a senior B2B copywriter.'",
                "Context: 'The client sells accounting software to small firms.'",
                "Task: 'Write 5 cold email subject lines.'",
                "Format: 'Return as a numbered list, max 8 words each.'",
                "Constraints: 'No emojis, no clickbait, professional tone.'",
              ],
            },
            {
              type: "callout",
              text: "If output is inconsistent, your prompt is under-specified — add a missing element from the list above.",
            },
          ],
          takeaways: [
            "Treat prompts as job specs, not questions.",
            "Role + context + task + format + constraints = reliable output.",
          ],
        },
        {
          id: "m3-l2",
          title: "Making output consistent at scale",
          summary: "Templates, examples, and guardrails.",
          minutes: 7,
          blocks: [
            {
              type: "paragraph",
              text: "One good result is luck; a hundred good results is a system. To sell a workflow, your prompt must produce the same quality on input you've never seen. Two levers make this happen: examples and guardrails.",
            },
            {
              type: "list",
              items: [
                "Few-shot examples: show 1-2 ideal outputs so the model copies the pattern.",
                "Guardrails: state what to avoid and how to handle edge cases.",
                "Templated variables: swap {{client}} and {{product}} so one prompt serves many jobs.",
              ],
            },
            {
              type: "quote",
              text: "Show the model what 'good' looks like, and it will reproduce it.",
            },
          ],
          takeaways: [
            "Examples teach the model your standard.",
            "Guardrails handle the messy edge cases.",
            "Variables turn one prompt into a reusable product.",
          ],
        },
      ],
      quiz: {
        id: "m3-quiz",
        title: "Module 3 Quiz · Prompting",
        passMark: 70,
        questions: [
          {
            id: "m3-q1",
            prompt: "A 'revenue prompt' is best described as…",
            options: ["A short question", "A job spec with role, context, task, format, constraints", "A single keyword", "A long story"],
            answer: 1,
          },
          {
            id: "m3-q2",
            prompt: "What makes output consistent across unseen inputs?",
            options: [
              "Luck",
              "Using a bigger model only",
              "Few-shot examples and guardrails",
              "Longer prompts with no structure",
            ],
            answer: 2,
          },
          {
            id: "m3-q3",
            prompt: "Why use templated variables like {{client}}?",
            options: [
              "They look technical",
              "So one prompt serves many jobs as a reusable product",
              "They confuse the model helpfully",
              "They are required by all APIs",
            ],
            answer: 1,
          },
        ],
      },
    },
    // ───────────────────────── MODULE 4 ─────────────────────────
    {
      id: "m4",
      title: "Module 4 · Packaging & Pricing Your Offer",
      overview:
        "Turn a working workflow into a clear offer with a price a client understands. Learn value-based pricing and how to present your service.",
      lessons: [
        {
          id: "m4-l1",
          title: "From workflow to offer",
          summary: "Package the result, not the tech.",
          minutes: 8,
          banner: illoIncome,
          blocks: [
            {
              type: "paragraph",
              text: "Clients don't buy 'an AI workflow'. They buy a result: more leads, saved hours, faster content. Your offer names that result, the deliverable, and the turnaround — in the client's language, not yours.",
            },
            {
              type: "list",
              items: [
                "Name the outcome: '20 researched cold emails per week.'",
                "Name the deliverable: 'Delivered to your inbox every Monday.'",
                "Name the turnaround and price: 'Setup in 3 days, then a monthly fee.'",
              ],
            },
            {
              type: "callout",
              text: "Never explain the tools on a sales page. Sell the outcome; keep the machinery invisible.",
            },
          ],
          takeaways: [
            "Sell the outcome, hide the machinery.",
            "A clear offer = outcome + deliverable + turnaround + price.",
          ],
        },
        {
          id: "m4-l2",
          title: "Pricing that respects value",
          summary: "Charge for the result, not the hours.",
          minutes: 7,
          blocks: [
            {
              type: "paragraph",
              text: "Hourly pricing punishes you for being fast — which is exactly what AI makes you. Price on the value the result creates for the client, and use recurring fees for anything you maintain.",
            },
            {
              type: "list",
              items: [
                "One-off setup fee for building the workflow.",
                "Monthly retainer for running and maintaining it.",
                "Anchor your price to the value: what is the result worth to them each month?",
              ],
            },
            {
              type: "quote",
              text: "If AI makes you 10x faster, hourly pricing makes you 10x poorer.",
            },
          ],
          takeaways: [
            "Avoid hourly — it punishes speed.",
            "Setup fee + monthly retainer is the durable model.",
            "Anchor price to client value, not your effort.",
          ],
        },
      ],
      quiz: {
        id: "m4-quiz",
        title: "Module 4 Quiz · Packaging & Pricing",
        passMark: 70,
        questions: [
          {
            id: "m4-q1",
            prompt: "What do clients actually buy?",
            options: ["The AI tools you use", "A result in their own language", "Your prompt library", "The model name"],
            answer: 1,
          },
          {
            id: "m4-q2",
            prompt: "Why is hourly pricing a poor fit for AI work?",
            options: [
              "It's illegal",
              "It punishes you for being fast",
              "Clients love it too much",
              "It's always the highest price",
            ],
            answer: 1,
          },
          {
            id: "m4-q3",
            prompt: "What's the durable pricing model for a maintained workflow?",
            options: [
              "One tiny flat fee forever",
              "Setup fee plus a monthly retainer",
              "Free, for exposure",
              "Pay only if they feel like it",
            ],
            answer: 1,
          },
        ],
      },
    },
    // ───────────────────────── MODULE 5 ─────────────────────────
    {
      id: "m5",
      title: "Module 5 · Landing Your First Client",
      overview:
        "Outreach, proof, and closing. Learn the exact steps to go from a working offer to money in your account.",
      lessons: [
        {
          id: "m5-l1",
          title: "Outreach that books calls",
          summary: "Simple, specific, low-pressure messages.",
          minutes: 9,
          banner: illoOutreach,
          blocks: [
            {
              type: "paragraph",
              text: "You don't need thousands of followers. You need 20 well-chosen prospects and a specific, helpful message. The formula: observe something real about their business, offer a concrete result, and ask one low-pressure question.",
            },
            {
              type: "list",
              items: [
                "Pick 20 businesses that clearly have the problem you solve.",
                "Reference something specific (a post, a gap, a repetitive task).",
                "Offer the outcome in one sentence.",
                "Ask a soft question: 'Would it help if I showed you how this works?'",
              ],
            },
            {
              type: "image",
              src: illoOutreach,
              caption: "Specific, helpful messages to the right 20 people beat mass spam.",
            },
          ],
          takeaways: [
            "20 targeted prospects beat a huge audience.",
            "Be specific, offer an outcome, ask softly.",
          ],
        },
        {
          id: "m5-l2",
          title: "Manufacturing proof with no portfolio",
          summary: "Show, don't tell — even on day one.",
          minutes: 7,
          blocks: [
            {
              type: "paragraph",
              text: "No clients yet? Build proof on spec. Run your workflow on the prospect's own business and show them the result before they pay. A working demo tailored to them beats any testimonial.",
            },
            {
              type: "list",
              items: [
                "Pick a target and run your workflow on their real data.",
                "Send a short before/after or sample output.",
                "Let the result do the selling.",
              ],
            },
            {
              type: "callout",
              text: "A tailored demo converts far better than a generic pitch — it removes all doubt.",
            },
          ],
          takeaways: [
            "Manufacture proof by running your workflow on their business.",
            "A tailored demo removes doubt faster than words.",
          ],
        },
        {
          id: "m5-l3",
          title: "Closing and delivering",
          summary: "Turn a yes into repeat revenue.",
          minutes: 6,
          blocks: [
            {
              type: "paragraph",
              text: "Closing is just making it easy to say yes: a clear scope, a clear price, and a simple next step. Then over-deliver on the first result so the retainer renews itself.",
            },
            {
              type: "list",
              items: [
                "Confirm scope and price in one short message.",
                "Get a small deposit or first payment before heavy work.",
                "Deliver the first result fast and slightly beyond expectation.",
                "Ask for a testimonial and a referral once they're happy.",
              ],
            },
            {
              type: "quote",
              text: "The best sales tactic is a first result that's impossible to ignore.",
            },
          ],
          takeaways: [
            "Make saying yes effortless: scope, price, next step.",
            "Over-deliver early to lock in the retainer.",
            "Turn happy clients into testimonials and referrals.",
          ],
        },
      ],
      quiz: {
        id: "m5-quiz",
        title: "Module 5 Quiz · First Client",
        passMark: 70,
        questions: [
          {
            id: "m5-q1",
            prompt: "What matters most for effective outreach?",
            options: [
              "A huge follower count",
              "20 targeted prospects with specific, helpful messages",
              "Sending the same DM to thousands",
              "Waiting to be discovered",
            ],
            answer: 1,
          },
          {
            id: "m5-q2",
            prompt: "How do you build proof with no portfolio?",
            options: [
              "Buy fake reviews",
              "Run your workflow on the prospect's own business and show the result",
              "Wait until you have clients",
              "Only talk about theory",
            ],
            answer: 1,
          },
          {
            id: "m5-q3",
            prompt: "What locks in a retainer after the first yes?",
            options: [
              "A complicated contract",
              "Over-delivering on the first result",
              "Disappearing for a week",
              "Raising the price immediately",
            ],
            answer: 1,
          },
          {
            id: "m5-q4",
            prompt: "Before doing heavy work, you should…",
            options: [
              "Work for free indefinitely",
              "Get a deposit or first payment",
              "Skip payment talk entirely",
              "Ask for the full amount plus a tip",
            ],
            answer: 1,
          },
        ],
      },
    },
  ],
  challenge: {
    title: "The 30-Day AI Income Challenge",
    intro:
      "Knowledge without action earns nothing. This challenge turns the course into money. Work through each task at your own pace and tick it off when it's genuinely done — no rush, no daily lock-in. Finish all of them and you'll have shipped a real AI offer and pitched real clients.",
    tasks: [
      { id: "c1", day: "Days 1-2", title: "Choose your income lane", detail: "Commit to ONE lane from Module 1 and write down the exact problem you'll solve and who has it." },
      { id: "c2", day: "Days 3-4", title: "Set up your lean stack", detail: "Create accounts for your LLM, automation glue, and data store. Connect them once with a test flow." },
      { id: "c3", day: "Days 5-7", title: "Build your first workflow", detail: "Assemble a trigger → process → store → deliver automation that produces one useful result end to end." },
      { id: "c4", day: "Days 8-10", title: "Write your revenue prompt", detail: "Craft and test a role/context/task/format/constraints prompt until output is consistently client-ready." },
      { id: "c5", day: "Days 11-13", title: "Make it repeatable", detail: "Add few-shot examples, guardrails, and templated variables so the workflow works on new inputs." },
      { id: "c6", day: "Days 14-16", title: "Package your offer", detail: "Write your one-paragraph offer: outcome, deliverable, turnaround, and price. Hide the tools." },
      { id: "c7", day: "Days 17-18", title: "Set your price", detail: "Decide your setup fee and monthly retainer, anchored to the value the result creates." },
      { id: "c8", day: "Days 19-21", title: "Build your prospect list", detail: "Find 20 businesses that clearly have the problem you solve. Note something specific about each." },
      { id: "c9", day: "Days 22-24", title: "Manufacture proof", detail: "Run your workflow on 2-3 real prospects and prepare a tailored demo or sample for each." },
      { id: "c10", day: "Days 25-27", title: "Send your outreach", detail: "Message all 20 prospects with a specific, helpful, low-pressure pitch. Track replies." },
      { id: "c11", day: "Days 28-29", title: "Book and run a call", detail: "Get at least one prospect on a call, show the demo, and present your offer clearly." },
      { id: "c12", day: "Day 30", title: "Close and deliver", detail: "Confirm scope and price, secure a deposit, and deliver a first result that's impossible to ignore." },
    ],
  },
};

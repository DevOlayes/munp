// Generates a demo PDF and manifest for the AI Income Blueprint reader test.
// Run once: `node scripts/generate-demo-pdf.mjs`.
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";

const OUT_PDF = "public/books/ai-income-blueprint-demo.pdf";
const OUT_MANIFEST = "public/books/ai-income-blueprint-demo.manifest.json";
fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });

const doc = new PDFDocument({ size: "LETTER", margin: 72, bufferPages: true });
doc.pipe(fs.createWriteStream(OUT_PDF));

const manifest = { chapters: [] };
let pageIndex = 1;

function newPage() {
  doc.addPage();
  pageIndex += 1;
}

function heading(text, size = 24) {
  doc.fillColor("#0a0a0a").font("Helvetica-Bold").fontSize(size).text(text);
  doc.moveDown(0.5);
}

function body(text) {
  doc.fillColor("#222").font("Helvetica").fontSize(12).text(text, { align: "justify", lineGap: 4 });
  doc.moveDown();
}

function tag(label, color) {
  doc.save();
  doc.fillColor(color).font("Helvetica-Bold").fontSize(10).text(label.toUpperCase(), { continued: false });
  doc.restore();
  doc.moveDown(0.5);
}

const longPara =
  "Most operators waste their first year chasing tactics. The blueprint reframes the work: pick one repeatable system, ship it for thirty days, and let the data tell you what to keep. Income follows discipline. Discipline follows a system. A system is what you build here. Read with a pen in your hand; the worksheets at the end of every chapter are where the actual return on this book lives.";

// ---------- Cover ----------
doc.fillColor("#0a0a0a");
doc.rect(0, 0, doc.page.width, doc.page.height).fill("#0a0a0a");
doc.fillColor("#34d399").font("Helvetica-Bold").fontSize(40).text("The AI", 72, 200);
doc.text("Income", 72);
doc.text("Blueprint", 72);
doc.fillColor("#a1a1aa").font("Helvetica").fontSize(14).text("A demo edition for the reader.", 72, 480);
doc.fillColor("#52525b").fontSize(11).text("Editorial Team · Demo", 72, 700);
manifest.chapters.push({ title: "Cover", page: pageIndex, items: [] });

// ---------- Intro ----------
newPage();
const introPage = pageIndex;
heading("Introduction");
body("Welcome. This short demo book exists so we can prove the reader works end-to-end — the table of contents, bookmarks, highlights, search, and quiz/activity jumps. Treat it as a real chapter while you test.");
body(longPara);
manifest.chapters.push({ title: "Introduction", page: introPage, items: [] });

// ---------- Chapter 1 ----------
newPage();
const ch1Page = pageIndex;
heading("Chapter 1 — The Operator Mindset");
body(longPara);
body(longPara);

newPage();
heading("1.1 Pick One Asset", 18);
body(longPara);
body("Action: write the single AI-powered offer you will sell this month. One sentence. No alternatives.");

newPage();
const ch1QuizPage = pageIndex;
tag("Quiz", "#10b981");
heading("Chapter 1 Quiz", 18);
body("1. What is the single most important constraint when choosing your first AI offer?");
body("2. Name two reasons most operators fail in the first 30 days.");
body("3. Describe, in one sentence, the smallest version of your offer you could ship this week.");

manifest.chapters.push({
  title: "Chapter 1 — The Operator Mindset",
  page: ch1Page,
  items: [{ title: "Chapter 1 Quiz", page: ch1QuizPage, type: "quiz" }],
});

// ---------- Chapter 2 ----------
newPage();
const ch2Page = pageIndex;
heading("Chapter 2 — Building the System");
body(longPara);
body(longPara);

newPage();
heading("2.1 The Daily Loop", 18);
body("Inputs in. Output shipped. Feedback logged. Repeat. The loop is everything.");
body(longPara);

newPage();
const ch2ActivityPage = pageIndex;
tag("Activity", "#3b82f6");
heading("Activity: Map Your Loop", 18);
body("Draw your current daily loop on paper. Mark every step that requires you personally. Circle the three that an AI workflow could absorb tomorrow.");

newPage();
const ch2ChallengePage = pageIndex;
tag("Challenge", "#f59e0b");
heading("30-Day Challenge: Ship Daily", 18);
body("For the next 30 days, publish one piece of evidence that your system works. A post. A demo. A client outcome. Miss a day, start over. The goal is not perfection — it is the streak.");

manifest.chapters.push({
  title: "Chapter 2 — Building the System",
  page: ch2Page,
  items: [
    { title: "Activity: Map Your Loop", page: ch2ActivityPage, type: "activity" },
    { title: "30-Day Challenge: Ship Daily", page: ch2ChallengePage, type: "challenge" },
  ],
});

// ---------- Closing ----------
newPage();
const closingPage = pageIndex;
heading("Closing");
body("You finished the demo. In the full edition, every chapter ends like this: a recap, a worksheet, and the next chapter's setup. Thank you for reading.");
manifest.chapters.push({ title: "Closing", page: closingPage, items: [] });

doc.end();

fs.writeFileSync(OUT_MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`Wrote ${OUT_PDF} and ${OUT_MANIFEST}`);

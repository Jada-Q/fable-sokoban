// Agent loop: Fable 5 plays Sokoban from raw screenshots.
//
//   node harness/run.mjs --level 1            # no cross-episode memory
//   node harness/run.mjs --level 1 --memory   # reads/updates memory/strategy.md
//   node harness/run.mjs --all --memory       # play levels 1..5 in sequence
//
// Each step is a stateless `claude -p` call: the model sees ONLY the current
// screenshot, a short in-episode action history, and (if --memory) strategy.md.
import puppeteer from "puppeteer-core";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const GAME_URL = "file://" + path.join(ROOT, "game", "index.html");
const MEMORY_FILE = path.join(ROOT, "memory", "strategy.md");
const MODEL = "claude-fable-5";
// Step cap = ~2x the hardest optimal (76) so a non-optimal-but-progressing
// agent can still finish, while a stuck agent terminates in bounded time.
const MAX_STEPS = 150;

const args = process.argv.slice(2);
const useMemory = args.includes("--memory");
const levels = args.includes("--all")
  ? [1, 2, 3, 4, 5]
  : args.includes("--hard")
  ? [6, 7, 8, 9, 10]
  : parseInt(args[args.indexOf("--level") + 1] || "1", 10) <= 0
  ? [1]
  : [parseInt(args[args.indexOf("--level") + 1] || "1", 10)];

function callClaude(prompt) {
  return new Promise((resolve, reject) => {
    // stdin ignored — otherwise claude -p waits 3s for piped input on every call
    const child = spawn(
      "claude",
      ["-p", "--model", MODEL, "--allowedTools", "Read", "--output-format", "json", prompt],
      { stdio: ["ignore", "pipe", "pipe"], timeout: 180_000 }
    );
    let stdout = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.on("error", reject);
    child.on("close", () => {
      try {
        const lines = stdout.trim().split("\n");
        resolve(JSON.parse(lines[lines.length - 1]));
      } catch (e) {
        reject(new Error("Unparseable CLI output: " + stdout.slice(0, 300)));
      }
    });
  });
}

function extractJson(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("No JSON in model reply: " + text.slice(0, 200));
  return JSON.parse(m[0]);
}

function buildPrompt(shotPath, history, memoryText) {
  return [
    `You are playing Sokoban. Read the screenshot at ${shotPath} to see the board.`,
    ``,
    `Rules: You are the BLUE CIRCLE. Push every ORANGE BOX onto a GREEN OUTLINED target square.`,
    `You can only PUSH boxes (never pull). A box moves one cell when you walk into it,`,
    `if the cell behind it is free. Gray cells are walls. A box pushed into a corner is stuck forever.`,
    ``,
    memoryText ? `Your strategy notes from previous episodes:\n${memoryText}\n` : ``,
    history.length
      ? `Your recent moves this episode (oldest first): ${history.join(", ")}.` +
        ` If recent moves repeat without progress, choose differently.`
      : `This is your first move of the episode.`,
    ``,
    `Think about which box to address and the push direction, checking you won't create a stuck box.`,
    `Reply with ONLY this JSON, no other text:`,
    `{"thought": "<one sentence>", "action": "up" | "down" | "left" | "right"}`,
  ].join("\n");
}

async function playLevel(page, level, runDir) {
  await page.goto(`${GAME_URL}?level=${level}`, { waitUntil: "load" });
  const history = [];
  const memoryText =
    useMemory && existsSync(MEMORY_FILE) ? readFileSync(MEMORY_FILE, "utf8").trim() : "";

  for (let step = 1; step <= MAX_STEPS; step++) {
    const shotPath = path.join(runDir, `L${level}-step${String(step).padStart(2, "0")}.png`);
    await page.screenshot({ path: shotPath });
    const before = await page.evaluate(() => window.__state);

    const t0 = Date.now();
    let decision;
    try {
      const res = await callClaude(buildPrompt(shotPath, history.slice(-6), memoryText));
      decision = extractJson(res.result);
    } catch (e) {
      console.log(`  step ${step}: model error — ${e.message.slice(0, 120)}; retrying once`);
      const res = await callClaude(buildPrompt(shotPath, history.slice(-6), memoryText));
      decision = extractJson(res.result);
    }

    await page.evaluate((a) => window.__move(a), decision.action);
    const after = await page.evaluate(() => window.__state);
    const moved = JSON.stringify(before.player) !== JSON.stringify(after.player);
    history.push(decision.action + (moved ? "" : "(blocked)"));

    appendFileSync(
      path.join(runDir, "log.jsonl"),
      JSON.stringify({ level, step, action: decision.action, thought: decision.thought,
                       moved, won: after.won, ms: Date.now() - t0 }) + "\n"
    );
    console.log(`  step ${step}: ${decision.action}${moved ? "" : " (blocked)"} — ${decision.thought}`);

    if (after.won) {
      await page.screenshot({ path: path.join(runDir, `L${level}-clear.png`) });
      return { won: true, steps: after.steps };
    }
  }
  return { won: false, steps: MAX_STEPS };
}

async function updateMemory(results) {
  const current = existsSync(MEMORY_FILE) ? readFileSync(MEMORY_FILE, "utf8") : "";
  const summary = results
    .map((r) => `Level ${r.level}: ${r.won ? `CLEARED in ${r.steps} steps` : "FAILED (step limit)"}`)
    .join("\n");
  const prompt = [
    `You just played Sokoban episodes with these results:\n${summary}`,
    ``,
    `Your existing strategy notes:\n${current || "(none yet)"}`,
    ``,
    `Rewrite the strategy notes for your future self playing the SAME levels again.`,
    `Keep what worked, add concrete lessons (which box order, what to avoid), drop stale advice.`,
    `Max 15 lines of markdown. Reply with ONLY the notes, no preamble.`,
  ].join("\n");
  const res = await callClaude(prompt);
  writeFileSync(MEMORY_FILE, res.result.trim() + "\n");
  console.log("memory/strategy.md updated");
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const runDir = path.join(ROOT, "runs", `${stamp}-${useMemory ? "mem" : "nomem"}`);
mkdirSync(runDir, { recursive: true });
console.log(`run dir: ${runDir}   memory: ${useMemory ? "ON" : "OFF"}`);

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
});
const page = await browser.newPage();
await page.setViewport({ width: 700, height: 600 });

const results = [];
for (const level of levels) {
  console.log(`\n=== Level ${level} ===`);
  const r = await playLevel(page, level, runDir);
  results.push({ level, ...r });
  console.log(r.won ? `CLEARED in ${r.steps} steps` : `FAILED at step limit (${MAX_STEPS})`);
}
await browser.close();

console.log("\n=== Summary ===");
for (const r of results) console.log(`L${r.level}: ${r.won ? `won/${r.steps} steps` : "lost"}`);
if (useMemory) await updateMemory(results);

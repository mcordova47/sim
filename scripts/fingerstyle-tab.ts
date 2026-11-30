// Prints the fingerstyle patterns as guitar tab (issue 251). Run: npm run tools -- fingerstyle-tab [pattern-id|all] [--write]
// With --write it rewrites docs/fingerstyle-patterns.md. Never part of the game; nothing in src imports this.
import { writeFileSync } from "node:fs";
import { FINGERSTYLE } from "../src/game/config";
import { legendText, patternsDoc, patternTab, tabProblems } from "../src/lab/fingerstyle-tab";

const args = process.argv.slice(2).filter((a) => a !== "--");
const write = args.includes("--write");
const which = args.find((a) => !a.startsWith("--")) ?? "all";

const problems = tabProblems();
if (problems.length) {
  console.error("The tab mapping is wrong:\n" + problems.map((p) => "  " + p).join("\n"));
  process.exit(1);
}
if (write) {
  const url = new URL("../docs/fingerstyle-patterns.md", import.meta.url);
  writeFileSync(url, patternsDoc());
  console.log("wrote docs/fingerstyle-patterns.md");
} else {
  const ids = FINGERSTYLE.patterns.map((p) => p.id);
  const list = which === "all" ? FINGERSTYLE.patterns : FINGERSTYLE.patterns.filter((p) => p.id === which);
  if (!list.length) {
    console.error(`No pattern named "${which}". Patterns: ${ids.join(", ")}`);
    process.exit(1);
  }
  console.log("Tuning: standard (E A D G B E), no capo. Melody frets are the lowest fret that plays the note.\n");
  console.log(legendText());
  for (const p of list) console.log("\n" + patternTab(p));
}

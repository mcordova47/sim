// Prints the fingerstyle patterns as guitar tab (issue 251). Run: npm run tools -- fingerstyle-tab [pattern-id|all]  (ids: the 12 patterns and steady-1, steady-2a, steady-2b) [--write]
// With --write it rewrites docs/fingerstyle-patterns.md. Never part of the game; nothing in src imports this.
import { writeFileSync } from "node:fs";
import { legendText, patternsDoc, tabProblems, tabsFor } from "../src/lab/fingerstyle-tab";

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
  const out = tabsFor(which);
  if (!out.ok) {
    console.error(out.error);
    process.exit(1);
  }
  console.log(out.text);
}

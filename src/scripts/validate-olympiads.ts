/** npm run validate:data. Stops the build when a record is broken. */
import { OLYMPIADS } from "../data/olympiads";
import { today } from "../lib/dates";
import { validateData } from "../lib/validateData";

const issues = validateData(OLYMPIADS, today());
const errors = issues.filter((i) => i.level === "error");
const count = (status: string) => OLYMPIADS.filter((o) => o.verification.status === status).length;

for (const i of issues) console[i.level === "error" ? "error" : "warn"](`${i.level.toUpperCase().padEnd(8)}${i.record}: ${i.message}`);
console.log(`\n${OLYMPIADS.length} olympiads: ${count("verified")} verified, ${count("needs_review")} need review, ${count("unverified_template")} unverified outlines.`);
console.log(errors.length === 0 ? "Data is valid." : `${errors.length} error(s). Fix them before building.`);
process.exit(errors.length === 0 ? 0 : 1);

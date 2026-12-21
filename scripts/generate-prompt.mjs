#!/usr/bin/env node
/**
 * CLI prompter: reads docs/prompter/prompt-input.json → prints ready Cursor prompt.
 *
 * Usage:
 *   node scripts/generate-prompt.mjs
 *   node scripts/generate-prompt.mjs path/to/input.json
 *
 * Copy docs/prompter/prompt-input.example.json to prompt-input.json and edit.
 */

import { readFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const defaultInput = join(root, "docs/prompter/prompt-input.json");
const inputPath = process.argv[2] ? join(process.cwd(), process.argv[2]) : defaultInput;

if (!existsSync(inputPath)) {
  console.error(`Missing input file: ${inputPath}`);
  console.error("Copy docs/prompter/prompt-input.example.json → docs/prompter/prompt-input.json");
  process.exit(1);
}

const input = JSON.parse(readFileSync(inputPath, "utf8"));

function normalizeUrl(url) {
  if (!url) return "";
  let p = String(url).trim();
  p = p.replace(/^\{\{base_url\}\}/i, "").replace(/^base_url/i, "");
  p = p.replace(/^https?:\/\/[^/]+/i, "");
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/+$/, "");
  if (!p.startsWith("/v1")) {
    p = p.startsWith("/admin") ? "/v1" + p : "/v1" + (p.startsWith("/") ? p : "/" + p);
  }
  return `POST ${p}`;
}

function formatJson(obj) {
  if (typeof obj === "string") {
    try {
      return JSON.stringify(JSON.parse(obj), null, 2);
    } catch {
      return obj;
    }
  }
  return JSON.stringify(obj, null, 2);
}

function dbSection(tables) {
  if (!tables?.length) return "No new tables for this endpoint.\n";
  let out = "";
  for (const t of tables) {
    out += `### Table: \`${t.table}\`\n\n`;
    out += "| Column | Type | Nullable | FK | Required | Description |\n";
    out += "|--------|------|----------|-----|----------|-------------|\n";
    for (const c of t.columns || []) {
      out += `| ${c.column} | ${c.type || ""} | ${c.nullable || ""} | ${c.fk || ""} | ${c.required || ""} | ${c.description || ""} |\n`;
    }
    out += "\n";
    if (t.sql_file) out += `**SQL:** \`${t.sql_file}\`\n\n`;
  }
  return out;
}

const apiName = input.api_name || "API";
const url = normalizeUrl(input.url);
const auth = input.auth === false || String(input.auth).toLowerCase() === "no" ? "No" : "Yes";
const domain = input.domain || "menu";
const reference = input.reference_module || domain;
const mount = input.route_mount || `/admin/${domain}`;
const rules = (input.business_rules || []).map((r) => `- ${r}`).join("\n") || "- (none provided)";
const assumptions = (input.assumptions || []).map((a) => `- ${a}`).join("\n") || "- None";

const specBody = `# Generated prompt — ${apiName}

## Meta

| Field | Value |
|-------|--------|
| Module | ${apiName} |
| Domain | \`src/domain/${domain}\` |
| Route mount | \`${mount}\` |
| Reference module | \`${reference}\` |
| Auth | ${auth} |

## Assumptions

${assumptions}

---

## Database

${dbSection(input.database?.tables)}

---

## API contract

### ${apiName}

| Field | Value |
|-------|--------|
| URL | \`${url}\` |
| Auth | ${auth} |

**Request**

\`\`\`json
${formatJson(input.request)}
\`\`\`

**Success response**

\`\`\`json
${formatJson(input.response)}
\`\`\`

**Business rules**

${rules}

---

## Agent tasks

1. Implement or fix endpoint to match contract exactly.
2. Middleware → service → controller → route in \`src/domain/${domain}\`.
3. Tests matching domain patterns.
4. \`npm run build\` && \`npm test\`.
5. PR summary per \`.cursor/rules/pr-checklist.mdc\`.

${input.out_of_scope ? `## Out of scope\n\n${input.out_of_scope}\n` : ""}
`;

const agentMessage = `Implement the API in the spec below.

Use skill: implement-api-module
Follow: AGENTS.md, docs/backend-conventions.md, docs/contract-format.md

Reference module: ${reference}
Domain: src/domain/${domain}

--- SPEC START ---
${specBody}
--- SPEC END ---`;

console.log("=".repeat(72));
console.log("COPY INTO NEW CURSOR AGENT CHAT (skill: implement-api-module)");
console.log("=".repeat(72));
console.log();
console.log(agentMessage);
console.log();
console.log("=".repeat(72));
console.log("(Optional) Save specBody to docs/specs/<name>.md");
console.log("=".repeat(72));

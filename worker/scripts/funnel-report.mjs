#!/usr/bin/env node
/**
 * Print the level funnel: which levels lose the most players, and where.
 *
 *   CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... npm run funnel
 *   npm run funnel -- --days 14
 *   npm run funnel -- --json > funnel.json
 *
 * The token needs one permission: Account > Account Analytics > Read. See worker/README.md,
 * "Level funnel: where players give up".
 *
 * This file only does I/O. The arithmetic lives in src/funnelReport.ts, which Node runs straight
 * from TypeScript (type stripping, Node 22.18 or later), and is unit-tested there.
 */

import { STAGE_LEVELS } from "../src/catalog.ts";
import {
    buildFunnelReport,
    knownSubjects,
    parseReportArgs,
    renderMarkdown,
    stepsQuery,
    totalsQuery,
} from "../src/funnelReport.ts";

const USAGE = `Usage: npm run funnel -- [--days N] [--min-starts N] [--json]

  --days N         window in days, 1 to 90 (default 30)
  --min-starts N   starts a level needs before it is ranked (default 20)
  --json           print the report as JSON instead of Markdown

Reads CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN from the environment.`;

const args = parseReportArgs(process.argv.slice(2));
if ("error" in args) {
    console.error(`${args.error}\n\n${USAGE}`);
    process.exit(2);
}
if (args.help) {
    console.log(USAGE);
    process.exit(0);
}

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
if (!accountId || !token) {
    console.error(
        "Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN first. The token needs Account > Account Analytics > Read.",
    );
    process.exit(1);
}

const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/analytics_engine/sql`;

/** One SQL API call. The body is the query text itself; the answer is `{ data: [...] }`. */
async function query(sql) {
    const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: sql,
    });
    const text = await response.text();
    if (!response.ok) {
        // A dataset only exists after its first write, so a fresh deploy answers "unknown table".
        const hint = /unknown table|does not exist|not found/i.test(text)
            ? "\nNo funnel data yet: the dataset is created by the first event the Worker writes."
            : "";
        throw new Error(`SQL API answered ${response.status}: ${text.trim().slice(0, 500)}${hint}`);
    }
    const parsed = JSON.parse(text);
    return Array.isArray(parsed?.data) ? parsed.data : [];
}

try {
    const [totals, steps] = await Promise.all([query(totalsQuery(args.days)), query(stepsQuery(args.days))]);
    const report = buildFunnelReport(totals, steps, {
        days: args.days,
        minStarts: args.minStarts,
        knownSubjects: knownSubjects(STAGE_LEVELS),
    });
    const generatedAt = new Date();
    process.stdout.write(
        args.json
            ? `${JSON.stringify({ generatedAt: generatedAt.toISOString(), ...report }, null, 2)}\n`
            : `${renderMarkdown(report, generatedAt)}\n`,
    );
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
}

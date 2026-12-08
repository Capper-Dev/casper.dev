import {
	type Envelope,
	type Opened,
	openSigned,
	readSigned,
	writeSigned,
} from "./signed-envelope";
import { parseStatsV2, type SocStatsV2 } from "./soc-stats-v2";

export const TACTICS = [
	"Reconnaissance",
	"Resource Development",
	"Initial Access",
	"Execution",
	"Persistence",
	"Privilege Escalation",
	"Defense Evasion",
	"Credential Access",
	"Discovery",
	"Lateral Movement",
	"Collection",
	"Command and Control",
	"Exfiltration",
	"Impact",
] as const;

export type Tactic = (typeof TACTICS)[number];
export type Levels = { low: number; medium: number; high: number };
export type SocStats = {
	v: 1;
	generated_at: string;
	agents_active: number;
	alerts: { h24: Levels; d7: Levels };
	tactics_7d: { tactic: Tactic; count: number }[];
	vulnerabilities: {
		critical: number;
		high: number;
		medium: number;
		low: number;
	};
};
export type AnyStats = SocStats | SocStatsV2;
export type LiveStats = { stats: AnyStats; stale: boolean };

const MAX_COUNT = 10_000_000;
const MAX_AGENTS = 100;
const STALE_MS = { 1: 3 * 60 * 60 * 1000, 2: 60 * 60 * 1000 } as const;
const STORE_KEY = "soc-stats.json";

const isObj = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

const hasExactly = (o: Record<string, unknown>, keys: readonly string[]) =>
	Object.keys(o).length === keys.length &&
	keys.every((k) => Object.hasOwn(o, k));

const isCount = (x: unknown): x is number =>
	typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= MAX_COUNT;

const isLevels = (x: unknown): x is Levels =>
	isObj(x) &&
	hasExactly(x, ["low", "medium", "high"]) &&
	isCount(x.low) &&
	isCount(x.medium) &&
	isCount(x.high);

const isTactic = (x: unknown): x is Tactic =>
	typeof x === "string" && (TACTICS as readonly string[]).includes(x);

function parseStats(x: unknown): SocStats | null {
	if (!isObj(x)) return null;
	if (
		!hasExactly(x, [
			"v",
			"generated_at",
			"agents_active",
			"alerts",
			"tactics_7d",
			"vulnerabilities",
		])
	)
		return null;
	if (x.v !== 1) return null;
	if (
		typeof x.generated_at !== "string" ||
		!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x.generated_at)
	)
		return null;
	if (!isCount(x.agents_active) || x.agents_active > MAX_AGENTS) return null;

	const alerts = x.alerts;
	if (
		!isObj(alerts) ||
		!hasExactly(alerts, ["h24", "d7"]) ||
		!isLevels(alerts.h24) ||
		!isLevels(alerts.d7)
	)
		return null;

	const tactics = x.tactics_7d;
	if (!Array.isArray(tactics) || tactics.length > TACTICS.length) return null;
	const seen = new Set<string>();
	for (const t of tactics) {
		if (
			!isObj(t) ||
			!hasExactly(t, ["tactic", "count"]) ||
			!isTactic(t.tactic) ||
			!isCount(t.count)
		)
			return null;
		if (seen.has(t.tactic)) return null;
		seen.add(t.tactic);
	}

	const v = x.vulnerabilities;
	if (!isObj(v) || !hasExactly(v, ["critical", "high", "medium", "low"]))
		return null;
	if (![v.critical, v.high, v.medium, v.low].every(isCount)) return null;

	return x as unknown as SocStats;
}

export function openEnvelope(x: unknown): Opened<AnyStats> | null {
	return openSigned<AnyStats>(x, (parsed) => {
		if (!isObj(parsed) || Object.hasOwn(parsed, "kind")) return null;
		return parsed.v === 2 ? parseStatsV2(parsed) : parseStats(parsed);
	});
}

export async function readStats(): Promise<LiveStats | null> {
	const stats = await readSigned(STORE_KEY, openEnvelope);
	if (!stats) return null;
	return {
		stats,
		stale: Date.now() - Date.parse(stats.generated_at) > STALE_MS[stats.v],
	};
}

export async function writeEnvelope(envelope: Envelope): Promise<void> {
	await writeSigned(STORE_KEY, envelope);
}

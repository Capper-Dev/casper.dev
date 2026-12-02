import { createPublicKey, type KeyObject, verify } from "node:crypto";
import { get, put } from "@vercel/blob";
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
export type Envelope = { payload: string; sig: string };
export type AnyStats = SocStats | SocStatsV2;
export type LiveStats = { stats: AnyStats; stale: boolean };

const MAX_COUNT = 10_000_000;
const MAX_AGENTS = 100;
const STALE_MS = { 1: 3 * 60 * 60 * 1000, 2: 60 * 60 * 1000 } as const;
const BLOB_PATH = "soc-stats.json";
const MAX_PAYLOAD_BYTES = 16_384;
const MAX_BLOB_BYTES = 32_768;

let cachedKey: KeyObject | null | undefined;

function publicKey(): KeyObject | null {
	if (cachedKey !== undefined) return cachedKey;
	const pem = process.env.SOC_STATS_PUBLIC_KEY?.replace(/\\n/g, "\n");
	cachedKey = pem ? createPublicKey(pem) : null;
	if (cachedKey && cachedKey.asymmetricKeyType !== "ed25519") cachedKey = null;
	return cachedKey;
}

export function hasPublicKey(): boolean {
	return publicKey() !== null;
}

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

export function openEnvelope(
	x: unknown,
): { stats: AnyStats; envelope: Envelope } | null {
	const key = publicKey();
	if (!key || !isObj(x) || !hasExactly(x, ["payload", "sig"])) return null;
	if (typeof x.payload !== "string" || typeof x.sig !== "string") return null;

	const data = Buffer.from(x.payload, "base64");
	const sig = Buffer.from(x.sig, "base64");
	if (data.length === 0 || data.length > MAX_PAYLOAD_BYTES || sig.length !== 64)
		return null;
	if (!verify(null, data, key, sig)) return null;

	let parsed: unknown;
	try {
		parsed = JSON.parse(data.toString("utf8"));
	} catch {
		return null;
	}

	const stats =
		isObj(parsed) && parsed.v === 2 ? parseStatsV2(parsed) : parseStats(parsed);
	return stats ? { stats, envelope: { payload: x.payload, sig: x.sig } } : null;
}

export async function readStats(): Promise<LiveStats | null> {
	try {
		const result = await get(BLOB_PATH, { access: "private", useCache: false });
		if (result?.statusCode !== 200) return null;
		if (result.blob.size > MAX_BLOB_BYTES) {
			await result.stream.cancel();
			return null;
		}
		const raw = await new Response(result.stream).text();
		const opened = openEnvelope(JSON.parse(raw));
		if (!opened) return null;
		return {
			stats: opened.stats,
			stale:
				Date.now() - Date.parse(opened.stats.generated_at) >
				STALE_MS[opened.stats.v],
		};
	} catch {
		return null;
	}
}

export async function writeEnvelope(envelope: Envelope): Promise<void> {
	await put(BLOB_PATH, JSON.stringify(envelope), {
		access: "private",
		addRandomSuffix: false,
		allowOverwrite: true,
		cacheControlMaxAge: 60,
		contentType: "application/json",
	});
}

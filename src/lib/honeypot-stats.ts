export type HpTotals = {
	connections: number;
	login_failed: number;
	login_success: number;
	commands: number;
	downloads: number;
	unique_ips: number;
};

export type TopEntry = { value: string; count: number };

export type HoneypotStats = {
	v: 1;
	kind: "honeypot";
	generated_at: string;
	totals: { h24: HpTotals; d7: HpTotals };
	protocols_7d: { ssh: number; telnet: number };
	hourly_24h: number[];
	daily_30d: { date: string; connections: number; unique_ips: number }[];
	funnel_7d: {
		connected: number;
		logged_in: number;
		ran_commands: number;
		tried_download: number;
	};
	top_usernames_7d: TopEntry[];
	top_passwords_7d: TopEntry[];
	top_commands_7d: TopEntry[];
	mitre_7d: { id: string; count: number }[];
};

const MAX_COUNT = 100_000_000;
const ISO_TS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const PRINTABLE = /^[\x20-\x7e]+$/;
const URLISH = /\b(?:https?|ftp|tftp):\/\//i;
const IPV4 = /\b\d{1,3}(?:\.\d{1,3}){3}\b/;
const MITRE_ID = /^T\d{4}(?:\.\d{3})?$/;

const isObj = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

const hasExactly = (o: Record<string, unknown>, keys: readonly string[]) =>
	Object.keys(o).length === keys.length &&
	keys.every((k) => Object.hasOwn(o, k));

const isCount = (x: unknown): x is number =>
	typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= MAX_COUNT;

const countsObj = (
	x: unknown,
	keys: readonly string[],
): x is Record<string, number> =>
	isObj(x) && hasExactly(x, keys) && keys.every((k) => isCount(x[k]));

const TOTAL_KEYS = [
	"connections",
	"login_failed",
	"login_success",
	"commands",
	"downloads",
	"unique_ips",
] as const;

function validTop(x: unknown, maxLen: number, forbidLinks: boolean): boolean {
	if (!Array.isArray(x) || x.length > 10) return false;
	const seen = new Set<string>();
	for (const e of x) {
		if (!isObj(e) || !hasExactly(e, ["value", "count"]) || !isCount(e.count))
			return false;
		const v = e.value;
		if (
			typeof v !== "string" ||
			v.length === 0 ||
			v.length > maxLen ||
			!PRINTABLE.test(v) ||
			seen.has(v)
		)
			return false;
		if (forbidLinks && (URLISH.test(v) || IPV4.test(v))) return false;
		seen.add(v);
	}
	return true;
}

function validDaily(x: unknown): boolean {
	if (!Array.isArray(x) || x.length > 31) return false;
	let prev = "";
	for (const d of x) {
		if (!isObj(d) || !hasExactly(d, ["date", "connections", "unique_ips"]))
			return false;
		if (typeof d.date !== "string" || !ISO_DAY.test(d.date) || d.date <= prev)
			return false;
		if (!isCount(d.connections) || !isCount(d.unique_ips)) return false;
		prev = d.date;
	}
	return true;
}

function validMitre(x: unknown): boolean {
	if (!Array.isArray(x) || x.length > 10) return false;
	return x.every(
		(e) =>
			isObj(e) &&
			hasExactly(e, ["id", "count"]) &&
			typeof e.id === "string" &&
			MITRE_ID.test(e.id) &&
			isCount(e.count),
	);
}

export function parseHoneypotStats(x: unknown): HoneypotStats | null {
	if (!isObj(x)) return null;
	const keys = [
		"v",
		"kind",
		"generated_at",
		"totals",
		"protocols_7d",
		"hourly_24h",
		"daily_30d",
		"funnel_7d",
		"top_usernames_7d",
		"top_passwords_7d",
		"top_commands_7d",
		"mitre_7d",
	];
	if (!hasExactly(x, keys) || x.v !== 1 || x.kind !== "honeypot") return null;
	if (typeof x.generated_at !== "string" || !ISO_TS.test(x.generated_at))
		return null;
	const t = x.totals;
	if (
		!isObj(t) ||
		!hasExactly(t, ["h24", "d7"]) ||
		!countsObj(t.h24, TOTAL_KEYS) ||
		!countsObj(t.d7, TOTAL_KEYS)
	)
		return null;
	if (!countsObj(x.protocols_7d, ["ssh", "telnet"])) return null;
	if (
		!Array.isArray(x.hourly_24h) ||
		x.hourly_24h.length !== 24 ||
		!x.hourly_24h.every(isCount)
	)
		return null;
	if (!validDaily(x.daily_30d)) return null;
	const f = x.funnel_7d;
	if (
		!countsObj(f, ["connected", "logged_in", "ran_commands", "tried_download"])
	)
		return null;
	if (
		f.logged_in > f.connected ||
		f.ran_commands > f.connected ||
		f.tried_download > f.connected
	)
		return null;
	if (
		!validTop(x.top_usernames_7d, 32, false) ||
		!validTop(x.top_passwords_7d, 32, false)
	)
		return null;
	if (!validTop(x.top_commands_7d, 96, true) || !validMitre(x.mitre_7d))
		return null;
	return x as unknown as HoneypotStats;
}

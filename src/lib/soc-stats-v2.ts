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
export type SeverityCounts = {
	critical: number;
	high: number;
	medium: number;
	low: number;
};

export type SocStatsV2 = {
	v: 2;
	generated_at: string;
	agents: {
		total: number;
		active: number;
		versions: number;
		platforms: { windows: number; linux: number; macos: number; other: number };
	};
	alerts: {
		h24: Levels;
		d7: Levels;
		prev_d7_total: number;
		hourly_24h: number[];
		daily_30d: { date: string; total: number; high: number }[];
		categories_24h: {
			auth_failed: number;
			auth_success: number;
			fim: number;
			sysmon: number;
		};
		mitre_techniques_7d: number;
	};
	tactics_7d: { tactic: Tactic; count: number }[];
	vulnerabilities: SeverityCounts & {
		unscored: number;
		total: number;
		no_vendor_fix: number;
		actionable: number;
		actionable_by_severity: SeverityCounts;
	};
	hardening_exposure: number | null;
};

export type HistoryDay = {
	date: string;
	critical: number;
	high: number;
	medium: number;
	low: number;
	actionable: number;
	agents_active_max: number;
	pushes: number;
};

const MAX_COUNT = 10_000_000;
const MAX_AGENTS = 100;
const MAX_HISTORY = 90;
const ISO_TS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

const isObj = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

const hasExactly = (o: Record<string, unknown>, keys: readonly string[]) =>
	Object.keys(o).length === keys.length &&
	keys.every((k) => Object.hasOwn(o, k));

const isCount = (x: unknown, max = MAX_COUNT): x is number =>
	typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= max;

const isDay = (x: unknown): x is string =>
	typeof x === "string" &&
	ISO_DAY.test(x) &&
	!Number.isNaN(Date.parse(`${x}T00:00:00Z`));

const countsObj = (
	x: unknown,
	keys: readonly string[],
	max = MAX_COUNT,
): x is Record<string, number> =>
	isObj(x) && hasExactly(x, keys) && keys.every((k) => isCount(x[k], max));

const LEVEL_KEYS = ["low", "medium", "high"] as const;
const SEV_KEYS = ["critical", "high", "medium", "low"] as const;

function validAgents(a: unknown): boolean {
	if (!isObj(a) || !hasExactly(a, ["total", "active", "versions", "platforms"]))
		return false;
	if (
		!isCount(a.total, MAX_AGENTS) ||
		!isCount(a.active, MAX_AGENTS) ||
		!isCount(a.versions, MAX_AGENTS)
	)
		return false;
	if (a.active > a.total || a.versions > a.total) return false;
	return countsObj(
		a.platforms,
		["windows", "linux", "macos", "other"],
		MAX_AGENTS,
	);
}

function validAlerts(a: unknown): boolean {
	if (
		!isObj(a) ||
		!hasExactly(a, [
			"h24",
			"d7",
			"prev_d7_total",
			"hourly_24h",
			"daily_30d",
			"categories_24h",
			"mitre_techniques_7d",
		])
	)
		return false;
	if (!countsObj(a.h24, LEVEL_KEYS) || !countsObj(a.d7, LEVEL_KEYS))
		return false;
	if (!isCount(a.prev_d7_total) || !isCount(a.mitre_techniques_7d, 1000))
		return false;
	if (
		!Array.isArray(a.hourly_24h) ||
		a.hourly_24h.length !== 24 ||
		!a.hourly_24h.every((n) => isCount(n))
	)
		return false;
	if (
		!countsObj(a.categories_24h, [
			"auth_failed",
			"auth_success",
			"fim",
			"sysmon",
		])
	)
		return false;
	if (!Array.isArray(a.daily_30d) || a.daily_30d.length > 31) return false;
	let prev = "";
	for (const d of a.daily_30d) {
		if (
			!isObj(d) ||
			!hasExactly(d, ["date", "total", "high"]) ||
			!isDay(d.date)
		)
			return false;
		if (
			!isCount(d.total) ||
			!isCount(d.high) ||
			d.high > d.total ||
			d.date <= prev
		)
			return false;
		prev = d.date;
	}
	return true;
}

function validTactics(t: unknown): boolean {
	if (!Array.isArray(t) || t.length > TACTICS.length) return false;
	const seen = new Set<string>();
	for (const e of t) {
		if (!isObj(e) || !hasExactly(e, ["tactic", "count"]) || !isCount(e.count))
			return false;
		if (
			typeof e.tactic !== "string" ||
			!(TACTICS as readonly string[]).includes(e.tactic) ||
			seen.has(e.tactic)
		)
			return false;
		seen.add(e.tactic);
	}
	return true;
}

function validVulns(v: unknown): boolean {
	const keys = [
		...SEV_KEYS,
		"unscored",
		"total",
		"no_vendor_fix",
		"actionable",
		"actionable_by_severity",
	];
	if (!isObj(v) || !hasExactly(v, keys)) return false;
	if (
		![...SEV_KEYS, "unscored", "total", "no_vendor_fix", "actionable"].every(
			(k) => isCount(v[k]),
		)
	)
		return false;
	if (!countsObj(v.actionable_by_severity, SEV_KEYS)) return false;
	const n = v as Record<string, number> & {
		actionable_by_severity: SeverityCounts;
	};
	if (n.critical + n.high + n.medium + n.low + n.unscored !== n.total)
		return false;
	if (n.no_vendor_fix + n.actionable !== n.total) return false;
	return SEV_KEYS.every((k) => n.actionable_by_severity[k] <= n[k]);
}

const validHardening = (h: unknown) =>
	h === null ||
	(typeof h === "number" && h >= 0 && h <= 10 && Math.round(h * 10) === h * 10);

export function parseStatsV2(x: unknown): SocStatsV2 | null {
	if (!isObj(x)) return null;
	const keys = [
		"v",
		"generated_at",
		"agents",
		"alerts",
		"tactics_7d",
		"vulnerabilities",
		"hardening_exposure",
	];
	if (!hasExactly(x, keys) || x.v !== 2) return null;
	if (typeof x.generated_at !== "string" || !ISO_TS.test(x.generated_at))
		return null;
	if (
		!validAgents(x.agents) ||
		!validAlerts(x.alerts) ||
		!validTactics(x.tactics_7d)
	)
		return null;
	if (!validVulns(x.vulnerabilities) || !validHardening(x.hardening_exposure))
		return null;
	return x as unknown as SocStatsV2;
}

export function parseHistory(x: unknown): HistoryDay[] | null {
	if (!Array.isArray(x) || x.length > MAX_HISTORY) return null;
	const keys = [
		"date",
		"critical",
		"high",
		"medium",
		"low",
		"actionable",
		"agents_active_max",
		"pushes",
	];
	let prev = "";
	for (const d of x) {
		if (!isObj(d) || !hasExactly(d, keys) || !isDay(d.date) || d.date <= prev)
			return null;
		if (!keys.slice(1).every((k) => isCount(d[k]))) return null;
		if (
			(d.pushes as number) > 24 * 60 ||
			(d.agents_active_max as number) > MAX_AGENTS
		)
			return null;
		prev = d.date;
	}
	return x as HistoryDay[];
}

export function nextHistory(
	history: HistoryDay[],
	s: SocStatsV2,
): HistoryDay[] {
	const date = s.generated_at.slice(0, 10);
	const last = history.at(-1);
	const same = last?.date === date ? last : undefined;
	const day: HistoryDay = {
		date,
		critical: s.vulnerabilities.critical,
		high: s.vulnerabilities.high,
		medium: s.vulnerabilities.medium,
		low: s.vulnerabilities.low,
		actionable: s.vulnerabilities.actionable,
		agents_active_max: Math.max(same?.agents_active_max ?? 0, s.agents.active),
		pushes: (same?.pushes ?? 0) + 1,
	};
	const base = same ? history.slice(0, -1) : history;
	return [...base, day].slice(-MAX_HISTORY);
}

export const pctChange = (from: number, to: number): number | null =>
	from === 0 ? null : Math.round(((to - from) / from) * 1000) / 10;

export function pipelineUptime(
	history: HistoryDay[],
	intervalMinutes = 15,
	now = Date.now(),
): number | null {
	const today = new Date(now).toISOString().slice(0, 10);
	const complete = history
		.slice(1)
		.filter((d) => d.date < today)
		.slice(-7);
	if (complete.length === 0) return null;
	const perDay = (24 * 60) / intervalMinutes;
	const received = complete.reduce(
		(sum, d) => sum + Math.min(d.pushes, perDay),
		0,
	);
	return Math.round((received / (complete.length * perDay)) * 1000) / 10;
}

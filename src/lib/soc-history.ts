import { get, put } from "@vercel/blob";
import type { SocStats } from "./soc-stats";

export type HistoryPoint = {
	date: string;
	critical: number;
	high: number;
	medium: number;
	low: number;
};

const HISTORY_PATH = "soc-history.json";
const MAX_DAYS = 90;
const MAX_COUNT = 10_000_000;
const MAX_BLOB_BYTES = 16_384;
const KEYS = ["date", "critical", "high", "medium", "low"] as const;

const isObj = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

const isCount = (x: unknown): x is number =>
	typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= MAX_COUNT;

const isDate = (x: unknown): x is string =>
	typeof x === "string" &&
	/^\d{4}-\d{2}-\d{2}$/.test(x) &&
	!Number.isNaN(Date.parse(`${x}T00:00:00Z`)) &&
	new Date(`${x}T00:00:00Z`).toISOString().startsWith(x);

function parsePoint(x: unknown): HistoryPoint | null {
	if (!isObj(x)) return null;
	if (
		Object.keys(x).length !== KEYS.length ||
		!KEYS.every((k) => Object.hasOwn(x, k))
	)
		return null;
	const { date, critical, high, medium, low } = x;
	if (!isDate(date)) return null;
	if (!isCount(critical) || !isCount(high) || !isCount(medium) || !isCount(low))
		return null;
	return { date, critical, high, medium, low };
}

function parseHistory(x: unknown): HistoryPoint[] | null {
	if (!Array.isArray(x) || x.length > MAX_DAYS) return null;
	const points: HistoryPoint[] = [];
	for (const item of x) {
		const point = parsePoint(item);
		if (!point) return null;
		const prev = points.at(-1);
		if (prev && prev.date >= point.date) return null;
		points.push(point);
	}
	return points;
}

export async function readHistory(): Promise<HistoryPoint[] | null> {
	try {
		const result = await get(HISTORY_PATH, {
			access: "private",
			useCache: false,
		});
		if (result?.statusCode !== 200) return null;
		if (result.blob.size > MAX_BLOB_BYTES) {
			await result.stream.cancel();
			return null;
		}
		return parseHistory(JSON.parse(await new Response(result.stream).text()));
	} catch {
		return null;
	}
}

export async function recordHistory(stats: SocStats): Promise<void> {
	const { critical, high, medium, low } = stats.vulnerabilities;
	const today: HistoryPoint = {
		date: stats.generated_at.slice(0, 10),
		critical,
		high,
		medium,
		low,
	};
	const existing = (await readHistory()) ?? [];
	const next = [...existing.filter((p) => p.date < today.date), today].slice(
		-MAX_DAYS,
	);
	await put(HISTORY_PATH, JSON.stringify(next), {
		access: "private",
		addRandomSuffix: false,
		allowOverwrite: true,
		cacheControlMaxAge: 60,
		contentType: "application/json",
	});
}

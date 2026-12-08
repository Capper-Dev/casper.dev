import { readText, writeText } from "./kv";
import {
	type HistoryDay,
	nextHistory,
	parseHistory,
	type SocStatsV2,
} from "./soc-stats-v2";

const HISTORY_KEY = "soc-history.json";
const MAX_STORED_BYTES = 32_768;

export async function readHistory(): Promise<HistoryDay[] | null> {
	try {
		const raw = await readText(HISTORY_KEY, MAX_STORED_BYTES);
		return raw === null ? null : parseHistory(JSON.parse(raw));
	} catch {
		return null;
	}
}

export async function recordHistory(stats: SocStatsV2): Promise<void> {
	const next = nextHistory((await readHistory()) ?? [], stats);
	await writeText(HISTORY_KEY, JSON.stringify(next));
}

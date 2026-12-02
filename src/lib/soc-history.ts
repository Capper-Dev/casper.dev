import { get, put } from "@vercel/blob";
import {
	type HistoryDay,
	nextHistory,
	parseHistory,
	type SocStatsV2,
} from "./soc-stats-v2";

const HISTORY_PATH = "soc-history.json";
const MAX_BLOB_BYTES = 32_768;

export async function readHistory(): Promise<HistoryDay[] | null> {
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

export async function recordHistory(stats: SocStatsV2): Promise<void> {
	const next = nextHistory((await readHistory()) ?? [], stats);
	await put(HISTORY_PATH, JSON.stringify(next), {
		access: "private",
		addRandomSuffix: false,
		allowOverwrite: true,
		cacheControlMaxAge: 60,
		contentType: "application/json",
	});
}

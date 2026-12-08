import { type HoneypotStats, parseHoneypotStats } from "./honeypot-stats";
import {
	type Envelope,
	type Opened,
	openSigned,
	readSigned,
	writeSigned,
} from "./signed-envelope";

export type LiveHoneypot = { stats: HoneypotStats; stale: boolean };

const STORE_KEY = "honeypot-stats.json";
const STALE_MS = 60 * 60 * 1000;

export function openHoneypotEnvelope(x: unknown): Opened<HoneypotStats> | null {
	return openSigned(x, parseHoneypotStats);
}

export async function readHoneypotStats(): Promise<LiveHoneypot | null> {
	const stats = await readSigned(STORE_KEY, openHoneypotEnvelope);
	if (!stats) return null;
	return {
		stats,
		stale: Date.now() - Date.parse(stats.generated_at) > STALE_MS,
	};
}

export async function writeHoneypotEnvelope(envelope: Envelope): Promise<void> {
	await writeSigned(STORE_KEY, envelope);
}

export type CastEvent = [
	time: number,
	code: "o" | "i" | "r" | "m",
	data: string,
];

export type Cast = {
	width: number;
	height: number;
	events: CastEvent[];
	markers: { time: number; label: string }[];
};

const URLISH = /\b(?:https?|ftp|tftp):\/\//i;
const IPV4 = /\b\d{1,3}(?:\.\d{1,3}){3}\b/;
const CODES = new Set(["o", "i", "r", "m"]);
const MAX_BYTES = 512 * 1024;

const isObj = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

const isEvent = (x: unknown): x is CastEvent =>
	Array.isArray(x) &&
	x.length === 3 &&
	typeof x[0] === "number" &&
	Number.isFinite(x[0]) &&
	x[0] >= 0 &&
	typeof x[1] === "string" &&
	CODES.has(x[1]) &&
	typeof x[2] === "string";

export function parseCast(text: string): Cast {
	if (text.length > MAX_BYTES) throw new Error("cast is too large");
	if (URLISH.test(text)) throw new Error("cast contains a URL");
	if (IPV4.test(text)) throw new Error("cast contains an IPv4 address");

	const [head, ...lines] = text.trim().split("\n");
	const header: unknown = JSON.parse(head ?? "");
	if (
		!isObj(header) ||
		header.version !== 2 ||
		typeof header.width !== "number" ||
		typeof header.height !== "number"
	)
		throw new Error("not an asciicast v2 header");

	const events: CastEvent[] = [];
	let prev = 0;
	for (const line of lines) {
		const event: unknown = JSON.parse(line);
		if (!isEvent(event) || event[0] < prev)
			throw new Error("invalid asciicast event");
		prev = event[0];
		events.push(event);
	}

	return {
		width: header.width,
		height: header.height,
		events,
		markers: events
			.filter((e) => e[1] === "m")
			.map(([time, , label]) => ({ time, label })),
	};
}

export function toTerminal(cast: Cast, cols: number, rows: number): string {
	const header = JSON.stringify({ version: 2, width: cols, height: rows });
	const events = cast.events.map(([time, code, data]) =>
		JSON.stringify([
			time,
			code,
			code === "o" ? data.replace(/\r?\n/g, "\r\n") : data,
		]),
	);
	return [header, ...events].join("\n");
}

export type MarkerGroup = { time: number; indices: number[] };

export function groupMarkers(
	markers: Cast["markers"],
	windowSeconds = 0.05,
): MarkerGroup[] {
	const groups: MarkerGroup[] = [];
	for (const [i, m] of markers.entries()) {
		const last = groups.at(-1);
		if (last && m.time - last.time <= windowSeconds) last.indices.push(i);
		else groups.push({ time: m.time, indices: [i] });
	}
	return groups;
}

import { createPublicKey, type KeyObject, verify } from "node:crypto";
import { get, put } from "@vercel/blob";

export type Envelope = { payload: string; sig: string };
export type Opened<T> = { stats: T; envelope: Envelope };

const MAX_PAYLOAD_BYTES = 16_384;
const MAX_BLOB_BYTES = 32_768;
const MAX_BODY = 32_768;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const MAX_SKEW_MS = 5 * 60 * 1000;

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

export const isObj = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

const hasExactly = (o: Record<string, unknown>, keys: readonly string[]) =>
	Object.keys(o).length === keys.length &&
	keys.every((k) => Object.hasOwn(o, k));

export function openSigned<T>(
	x: unknown,
	parse: (parsed: unknown) => T | null,
): Opened<T> | null {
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

	const stats = parse(parsed);
	return stats ? { stats, envelope: { payload: x.payload, sig: x.sig } } : null;
}

export async function readSigned<T>(
	path: string,
	open: (x: unknown) => Opened<T> | null,
): Promise<T | null> {
	try {
		const result = await get(path, { access: "private", useCache: false });
		if (result?.statusCode !== 200) return null;
		if (result.blob.size > MAX_BLOB_BYTES) {
			await result.stream.cancel();
			return null;
		}
		const raw = await new Response(result.stream).text();
		return open(JSON.parse(raw))?.stats ?? null;
	} catch {
		return null;
	}
}

export async function writeSigned(
	path: string,
	envelope: Envelope,
): Promise<void> {
	await put(path, JSON.stringify(envelope), {
		access: "private",
		addRandomSuffix: false,
		allowOverwrite: true,
		cacheControlMaxAge: 60,
		contentType: "application/json",
	});
}

const status = (code: number) =>
	new Response(null, {
		status: code,
		headers: { "Cache-Control": "no-store" },
	});

export function methodNotAllowed(): Response {
	return status(405);
}

export async function ingestSigned<T extends { generated_at: string }>(
	req: Request,
	{
		open,
		readCurrent,
		write,
		after,
	}: {
		open: (x: unknown) => Opened<T> | null;
		readCurrent: () => Promise<T | null>;
		write: (envelope: Envelope) => Promise<void>;
		after?: (stats: T) => Promise<void>;
	},
): Promise<Response> {
	if (!hasPublicKey()) return status(503);
	if (!req.headers.get("content-type")?.startsWith("application/json"))
		return status(415);

	const length = Number(req.headers.get("content-length"));
	if (!Number.isInteger(length) || length <= 0 || length > MAX_BODY)
		return status(413);

	const raw = await req.text();
	if (raw.length > MAX_BODY) return status(413);

	let body: unknown;
	try {
		body = JSON.parse(raw);
	} catch {
		return status(400);
	}

	const opened = open(body);
	if (!opened) return status(401);

	const generated = Date.parse(opened.stats.generated_at);
	const age = Date.now() - generated;
	if (age < -MAX_SKEW_MS || age > MAX_AGE_MS) return status(409);

	const current = await readCurrent();
	if (current && generated <= Date.parse(current.generated_at))
		return status(409);

	await write(opened.envelope);
	if (after) await after(opened.stats).catch(() => undefined);
	return status(204);
}

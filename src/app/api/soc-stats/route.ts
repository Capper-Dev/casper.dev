import { recordHistory } from "@/lib/soc-history";
import {
	hasPublicKey,
	openEnvelope,
	readStats,
	writeEnvelope,
} from "@/lib/soc-stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 32_768;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const MAX_SKEW_MS = 5 * 60 * 1000;

const status = (code: number) =>
	new Response(null, {
		status: code,
		headers: { "Cache-Control": "no-store" },
	});

export async function POST(req: Request) {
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

	const opened = openEnvelope(body);
	if (!opened) return status(401);

	const generated = Date.parse(opened.stats.generated_at);
	const age = Date.now() - generated;
	if (age < -MAX_SKEW_MS || age > MAX_AGE_MS) return status(409);

	const current = await readStats();
	if (current && generated <= Date.parse(current.stats.generated_at))
		return status(409);

	await writeEnvelope(opened.envelope);
	if (opened.stats.v === 2)
		await recordHistory(opened.stats).catch(() => undefined);
	return status(204);
}

export function GET() {
	return status(405);
}

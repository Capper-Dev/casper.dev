import {
	openHoneypotEnvelope,
	readHoneypotStats,
	writeHoneypotEnvelope,
} from "@/lib/honeypot-store";
import { ingestSigned, methodNotAllowed } from "@/lib/signed-envelope";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	return ingestSigned(req, {
		open: openHoneypotEnvelope,
		readCurrent: async () => (await readHoneypotStats())?.stats ?? null,
		write: writeHoneypotEnvelope,
	});
}

export function GET() {
	return methodNotAllowed();
}

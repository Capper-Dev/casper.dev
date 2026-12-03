import { ingestSigned, methodNotAllowed } from "@/lib/signed-envelope";
import { recordHistory } from "@/lib/soc-history";
import { openEnvelope, readStats, writeEnvelope } from "@/lib/soc-stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	return ingestSigned(req, {
		open: openEnvelope,
		readCurrent: async () => (await readStats())?.stats ?? null,
		write: writeEnvelope,
		after: async (stats) => {
			if (stats.v === 2) await recordHistory(stats);
		},
	});
}

export function GET() {
	return methodNotAllowed();
}

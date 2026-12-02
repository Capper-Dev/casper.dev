import { strict as assert } from "node:assert";
import { generateKeyPairSync, sign } from "node:crypto";
import { openEnvelope } from "../src/lib/soc-stats";
import {
	type HistoryDay,
	nextHistory,
	parseHistory,
	parseStatsV2,
	pctChange,
	pipelineUptime,
	type SocStatsV2,
} from "../src/lib/soc-stats-v2";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
process.env.SOC_STATS_PUBLIC_KEY = publicKey
	.export({ type: "spki", format: "pem" })
	.toString();

const envelope = (payload: unknown) => {
	const data = Buffer.from(JSON.stringify(payload));
	return {
		payload: data.toString("base64"),
		sig: sign(null, data, privateKey).toString("base64"),
	};
};

const v1 = {
	v: 1,
	generated_at: "2026-12-02T12:00:00Z",
	agents_active: 3,
	alerts: {
		h24: { low: 120, medium: 14, high: 2 },
		d7: { low: 900, medium: 80, high: 9 },
	},
	tactics_7d: [{ tactic: "Persistence", count: 4 }],
	vulnerabilities: { critical: 20, high: 300, medium: 400, low: 30 },
};

const v2 = (): SocStatsV2 => ({
	v: 2,
	generated_at: "2026-12-02T12:00:00Z",
	agents: {
		total: 3,
		active: 3,
		versions: 1,
		platforms: { windows: 2, linux: 1, macos: 0, other: 0 },
	},
	alerts: {
		h24: { low: 120, medium: 14, high: 2 },
		d7: { low: 900, medium: 80, high: 9 },
		prev_d7_total: 1200,
		hourly_24h: Array.from({ length: 24 }, (_, i) => i * 2),
		daily_30d: Array.from({ length: 30 }, (_, i) => ({
			date: `2026-11-${String(i + 1).padStart(2, "0")}`,
			total: 100 + i,
			high: i % 5,
		})),
		categories_24h: { auth_failed: 4, auth_success: 12, fim: 7, sysmon: 90 },
		mitre_techniques_7d: 11,
	},
	tactics_7d: [
		{ tactic: "Persistence", count: 4 },
		{ tactic: "Discovery", count: 9 },
	],
	vulnerabilities: {
		critical: 10,
		high: 200,
		medium: 300,
		low: 40,
		unscored: 50,
		total: 600,
		no_vendor_fix: 592,
		actionable: 8,
		actionable_by_severity: { critical: 0, high: 3, medium: 5, low: 0 },
	},
	hardening_exposure: 1.3,
});

const cases: [string, () => void][] = [
	[
		"v1 envelope accepted",
		() => assert.equal(openEnvelope(envelope(v1))?.stats.v, 1),
	],
	[
		"v2 envelope accepted",
		() => assert.equal(openEnvelope(envelope(v2()))?.stats.v, 2),
	],
	[
		"max-size v2 envelope accepted",
		() => {
			const big = {
				...v2(),
				alerts: {
					...v2().alerts,
					daily_30d: [
						...v2().alerts.daily_30d,
						{ date: "2026-12-01", total: 9_999_999, high: 9_999_999 },
					],
				},
			};
			assert.ok(Buffer.byteLength(JSON.stringify(big)) > 2000);
			assert.equal(openEnvelope(envelope(big))?.stats.v, 2);
		},
	],
	[
		"tampered signature rejected",
		() => {
			const e = envelope(v2());
			assert.equal(
				openEnvelope({
					...e,
					payload: envelope({ ...v2(), agents: { ...v2().agents, active: 1 } })
						.payload,
				}),
				null,
			);
		},
	],
	[
		"unknown field rejected",
		() => assert.equal(parseStatsV2({ ...v2(), extra: 1 }), null),
	],
	[
		"active > total rejected",
		() =>
			assert.equal(
				parseStatsV2({ ...v2(), agents: { ...v2().agents, active: 4 } }),
				null,
			),
	],
	[
		"no_vendor_fix + actionable != total rejected",
		() =>
			assert.equal(
				parseStatsV2({
					...v2(),
					vulnerabilities: { ...v2().vulnerabilities, actionable: 9 },
				}),
				null,
			),
	],
	[
		"hourly_24h wrong length rejected",
		() =>
			assert.equal(
				parseStatsV2({
					...v2(),
					alerts: { ...v2().alerts, hourly_24h: [1, 2, 3] },
				}),
				null,
			),
	],
	[
		"unknown field inside v2 rejected by openEnvelope",
		() => assert.equal(openEnvelope(envelope({ ...v2(), extra: 1 })), null),
	],
	[
		"v1 with v2 fields rejected",
		() =>
			assert.equal(
				openEnvelope(envelope({ ...v1, hardening_exposure: 1.3 })),
				null,
			),
	],
	[
		"history roll-up and validation",
		() => {
			let h: HistoryDay[] = [];
			h = nextHistory(h, v2());
			h = nextHistory(h, { ...v2(), generated_at: "2026-12-02T12:15:00Z" });
			h = nextHistory(h, { ...v2(), generated_at: "2026-12-03T00:00:00Z" });
			assert.equal(h.length, 2);
			assert.equal(h[0]?.pushes, 2);
			assert.deepEqual(parseHistory(h), h);
			assert.equal(parseHistory([{ date: "2026-12-02", critical: 1 }]), null);
			assert.equal(
				parseHistory([
					{ date: "2026-12-02", critical: 1, high: 1, medium: 1, low: 1 },
				]),
				null,
			);
		},
	],
	[
		"pctChange and uptime",
		() => {
			assert.equal(pctChange(125, 26), -79.2);
			assert.equal(pctChange(0, 5), null);
			const day = (date: string, pushes: number): HistoryDay => ({
				date,
				critical: 0,
				high: 0,
				medium: 0,
				low: 0,
				actionable: 0,
				agents_active_max: 3,
				pushes,
			});
			assert.equal(
				pipelineUptime(
					[day("2026-12-01", 10), day("2026-12-02", 96), day("2026-12-03", 48)],
					15,
					Date.parse("2026-12-04T10:00:00Z"),
				),
				75,
			);
		},
	],
];

const log = (line: string) =>
	process.stdout.write(`${line}
`);

let failed = 0;
for (const [name, run] of cases) {
	try {
		run();
		log(`ok   ${name}`);
	} catch (error) {
		failed++;
		log(`FAIL ${name}`);
		log(String(error));
	}
}
log(`${cases.length - failed}/${cases.length} passed`);
if (failed > 0) process.exit(1);

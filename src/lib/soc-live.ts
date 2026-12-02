import type { Levels, LiveStats } from "./soc-stats";
import {
	type HistoryDay,
	pctChange,
	pipelineUptime,
	type SeverityCounts,
	type SocStatsV2,
} from "./soc-stats-v2";

export type LiveView = {
	version: 1 | 2;
	generatedAt: string;
	stale: boolean;
	agents: {
		active: number;
		total: number | null;
		versions: number | null;
		platforms: SocStatsV2["agents"]["platforms"] | null;
	};
	alerts: {
		h24: Levels;
		d7: Levels;
		weekChange: number | null;
		hourly: number[] | null;
		daily: SocStatsV2["alerts"]["daily_30d"] | null;
		categories: SocStatsV2["alerts"]["categories_24h"] | null;
		techniques: number | null;
	};
	tactics: { tactic: string; count: number; share: number }[];
	vulns: SeverityCounts & {
		unscored: number | null;
		total: number | null;
		noVendorFix: number | null;
		actionable: number | null;
		actionableBySeverity: SeverityCounts | null;
	};
	hardening: number | null;
	pipeline: { uptime: number | null; pushesToday: number | null };
	history: HistoryDay[];
};

const levelSum = (l: Levels) => l.low + l.medium + l.high;

export function liveView(
	live: LiveStats | null,
	history: HistoryDay[] | null,
	now = Date.now(),
): LiveView | null {
	if (!live) return null;
	const { stats, stale } = live;
	const days = history ?? [];
	const tacticTotal = stats.tactics_7d.reduce((s, t) => s + t.count, 0);
	const tactics = [...stats.tactics_7d]
		.sort((a, b) => b.count - a.count)
		.map((t) => ({
			...t,
			share: tacticTotal > 0 ? Math.round((t.count / tacticTotal) * 100) : 0,
		}));
	const base = {
		generatedAt: stats.generated_at,
		stale,
		tactics,
		history: days,
	};

	if (stats.v === 1) {
		return {
			...base,
			version: 1,
			agents: {
				active: stats.agents_active,
				total: null,
				versions: null,
				platforms: null,
			},
			alerts: {
				h24: stats.alerts.h24,
				d7: stats.alerts.d7,
				weekChange: null,
				hourly: null,
				daily: null,
				categories: null,
				techniques: null,
			},
			vulns: {
				...stats.vulnerabilities,
				unscored: null,
				total: null,
				noVendorFix: null,
				actionable: null,
				actionableBySeverity: null,
			},
			hardening: null,
			pipeline: { uptime: null, pushesToday: null },
		};
	}

	const today = new Date(now).toISOString().slice(0, 10);
	const { vulnerabilities: v, alerts, agents } = stats;
	return {
		...base,
		version: 2,
		agents: {
			active: agents.active,
			total: agents.total,
			versions: agents.versions,
			platforms: agents.platforms,
		},
		alerts: {
			h24: alerts.h24,
			d7: alerts.d7,
			weekChange: pctChange(alerts.prev_d7_total, levelSum(alerts.d7)),
			hourly: alerts.hourly_24h,
			daily: alerts.daily_30d,
			categories: alerts.categories_24h,
			techniques: alerts.mitre_techniques_7d,
		},
		vulns: {
			critical: v.critical,
			high: v.high,
			medium: v.medium,
			low: v.low,
			unscored: v.unscored,
			total: v.total,
			noVendorFix: v.no_vendor_fix,
			actionable: v.actionable,
			actionableBySeverity: v.actionable_by_severity,
		},
		hardening: stats.hardening_exposure,
		pipeline: {
			uptime: days.length > 0 ? pipelineUptime(days, 15, now) : null,
			pushesToday: days.find((d) => d.date === today)?.pushes ?? null,
		},
	};
}

const PLATFORM_KEYS = ["windows", "linux", "macos", "other"] as const;

export function platformSummary(
	platforms: SocStatsV2["agents"]["platforms"] | null,
	labels: Record<(typeof PLATFORM_KEYS)[number], string>,
): string | null {
	if (!platforms) return null;
	return PLATFORM_KEYS.filter((k) => platforms[k] > 0)
		.map((k) => `${platforms[k]} ${labels[k]}`)
		.join(" · ");
}

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass } from "@/components/ui/styles";
import {
	changeTone,
	DayBars,
	Sparkline,
	signed,
} from "@/components/write-up/charts";
import { LiveAgo } from "@/components/write-up/live-ago";
import { LiveTag } from "@/components/write-up/live-tag";
import { RichText } from "@/components/write-up/rich-text";
import { Hint } from "@/components/write-up/term";
import { formatNumber } from "@/lib/format";
import { live } from "@/lib/soc";
import { type LiveView, platformSummary } from "@/lib/soc-live";
import type { Levels } from "@/lib/soc-stats";

type HintKey = keyof typeof live.hints;

function CardTitle({ hint, stale }: { hint: HintKey; stale: boolean }) {
	const { title, body } = live.hints[hint];
	return (
		<h3 className="flex items-center justify-between gap-2 text-sm text-neutral-400">
			<span className="flex items-center gap-1">
				{title}
				<Hint title={title} body={body} />
			</span>
			<LiveTag stale={stale} />
		</h3>
	);
}

const levels: { key: keyof Levels; dot: string }[] = [
	{ key: "low", dot: "bg-neutral-500" },
	{ key: "medium", dot: "bg-amber-400" },
	{ key: "high", dot: "bg-red-400" },
];

const severities = [
	{ key: "critical", dot: "bg-red-400" },
	{ key: "high", dot: "bg-amber-400" },
	{ key: "medium", dot: "bg-neutral-500" },
	{ key: "low", dot: "bg-neutral-700" },
] as const;

function Dot({ className }: { className: string }) {
	return (
		<span
			aria-hidden="true"
			className={`size-1.5 shrink-0 rounded-full ${className}`}
		/>
	);
}

function Note() {
	return (
		<>
			<p className="text-muted mt-4 text-xs">{live.footer}</p>
			<p className="text-muted mt-2 text-xs">
				{live.honeypotNote.text}{" "}
				<Link
					href={live.honeypotNote.href}
					className="text-neutral-400 underline decoration-neutral-700 underline-offset-2 transition-colors duration-200 hover:text-white focus-visible:text-white"
				>
					{live.honeypotNote.label}
				</Link>
			</p>
		</>
	);
}

function hourLabel(generatedAt: string, index: number) {
	const end = Date.parse(generatedAt) - 60 * 60 * 1000;
	const start = new Date(end - (24 - index) * 60 * 60 * 1000);
	return `${String(start.getUTCHours()).padStart(2, "0")}:00 UTC`;
}

export function LiveStats({ view }: { view: LiveView | null }) {
	if (!view) {
		return (
			<>
				<p
					className={`flex items-center gap-2 ${cardClass} text-muted p-5 text-sm`}
				>
					<Dot className="bg-neutral-600" />
					{live.unavailable}
				</p>
				<Note />
			</>
		);
	}

	const { stale, agents, alerts } = view;
	const platforms = platformSummary(agents.platforms, live.platforms);
	const maxTactic = Math.max(1, ...view.tactics.map((t) => t.count));

	return (
		<>
			<div className={stale ? "opacity-60" : undefined}>
				<div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
					<LiveTag stale={stale} />
					{stale && <Badge tone="warn">{live.stale}</Badge>}
					<span className="text-muted ml-auto">
						{live.updated}{" "}
						<LiveAgo
							iso={view.generatedAt}
							className="font-mono text-neutral-400"
						/>
					</span>
				</div>

				<div className="grid gap-3 sm:grid-cols-3">
					<div className={`flex flex-col ${cardClass} p-5`}>
						<CardTitle hint="agents" stale={stale} />
						<p className="mt-auto pt-4 font-mono text-4xl font-semibold text-neutral-100 tabular-nums">
							{formatNumber(agents.active)}
							{agents.total !== null && (
								<span className="text-muted text-xl">
									/{formatNumber(agents.total)}
								</span>
							)}
						</p>
						{platforms && (
							<p className="text-muted mt-2 font-mono text-[11px]">
								{platforms}
							</p>
						)}
					</div>

					<div className={`${cardClass} p-5 sm:col-span-2`}>
						<CardTitle hint="alerts" stale={stale} />
						<table className="mt-3 w-full text-sm">
							<thead>
								<tr className={labelClass}>
									<th scope="col" className="pb-2 text-left font-normal">
										<span className="sr-only">periode</span>
									</th>
									{levels.map((l) => (
										<th
											key={l.key}
											scope="col"
											className="pb-2 text-right font-normal"
										>
											<span className="inline-flex items-center gap-1.5">
												<Dot className={l.dot} />
												{live.levels[l.key]}
											</span>
										</th>
									))}
								</tr>
							</thead>
							<tbody className="font-mono tabular-nums">
								{(["h24", "d7"] as const).map((period) => (
									<tr key={period} className="border-t border-neutral-900">
										<th
											scope="row"
											className="text-muted py-2 text-left font-normal"
										>
											{live.periods[period]}
										</th>
										{levels.map((l) => (
											<td
												key={l.key}
												className="py-2 text-right text-lg text-neutral-100"
											>
												{formatNumber(alerts[period][l.key])}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{(alerts.hourly || alerts.daily) && (
					<div className="mt-3 grid gap-3 sm:grid-cols-2">
						{alerts.hourly && (
							<div className={`${cardClass} p-5`}>
								<CardTitle hint="hourly" stale={stale} />
								<Sparkline
									label={live.hints.hourly.title}
									points={alerts.hourly.map((value, i) => ({
										key: String(i),
										title: hourLabel(view.generatedAt, i),
										value,
									}))}
									start={live.hourlyRange.start}
									end={live.hourlyRange.end}
								/>
							</div>
						)}
						{alerts.daily && alerts.daily.length > 0 && (
							<div className={`${cardClass} p-5`}>
								<CardTitle hint="daily" stale={stale} />
								<DayBars
									days={alerts.daily.map((d) => ({
										date: d.date,
										total: d.total,
										part: d.high,
									}))}
									label={live.hints.daily.title}
									totalLabel={live.dailyBars.total}
									partLabel={live.dailyBars.part}
									partClass="bg-red-400"
								/>
								<p className="text-muted mt-3 text-xs">
									{live.weekLabel}:{" "}
									<span
										className={`font-mono ${
											alerts.weekChange !== null
												? changeTone(alerts.weekChange)
												: ""
										}`}
									>
										{alerts.weekChange !== null
											? `${signed(alerts.weekChange, 1)} %`
											: "—"}
									</span>
								</p>
							</div>
						)}
					</div>
				)}

				{alerts.categories && (
					<dl className="mt-3 grid grid-cols-3 gap-3">
						{live.categories.map((c) => (
							<div key={c.key} className={`flex flex-col ${cardClass} p-4`}>
								<dt className="text-muted order-2 mt-1 text-xs">{c.label}</dt>
								<dd className="order-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums">
									{formatNumber(alerts.categories?.[c.key] ?? 0)}
								</dd>
							</div>
						))}
						<div className="text-muted col-span-3 -mt-1 flex items-center gap-1 text-xs">
							{live.hints.categories.title}
							<Hint
								title={live.hints.categories.title}
								body={live.hints.categories.body}
							/>
						</div>
					</dl>
				)}

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="tactics" stale={stale} />
					{view.tactics.length === 0 ? (
						<p className="text-muted mt-3 text-sm">{live.noTactics}</p>
					) : (
						<ul className="mt-4 space-y-2.5">
							{view.tactics.map((t) => (
								<li
									key={t.tactic}
									className="grid grid-cols-[minmax(0,8.5rem)_1fr_auto] items-center gap-3 text-xs sm:grid-cols-[11rem_1fr_auto]"
								>
									<span className="truncate font-mono text-neutral-400">
										{t.tactic}
									</span>
									<span
										aria-hidden="true"
										className="h-1.5 overflow-hidden rounded-full bg-neutral-900"
									>
										<span
											className="block h-full rounded-full bg-neutral-400"
											style={{ width: `${(t.count / maxTactic) * 100}%` }}
										/>
									</span>
									<span className="font-mono text-neutral-200 tabular-nums">
										{formatNumber(t.count)}
										<span className="text-muted ml-2 inline-block w-9 text-right">
											{t.share}%
										</span>
									</span>
								</li>
							))}
						</ul>
					)}
					{alerts.techniques !== null && (
						<p className="mt-4 text-sm text-neutral-300">
							<span className="font-mono text-neutral-100">
								{formatNumber(alerts.techniques)}
							</span>{" "}
							{live.techniques}
						</p>
					)}
					<p className="text-muted mt-4 text-xs">
						<RichText text={live.tacticsNote} />{" "}
						<a
							href={live.tacticsLink.href}
							className="text-neutral-400 underline decoration-neutral-700 underline-offset-2 transition-colors duration-200 hover:text-white focus-visible:text-white"
						>
							{live.tacticsLink.label}
						</a>
					</p>
				</div>

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="vulnerabilities" stale={stale} />
					<dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
						{severities.map((s) => (
							<div key={s.key} className="flex flex-col">
								<dt className="text-muted order-2 mt-1 flex items-center gap-1.5 text-xs">
									<Dot className={s.dot} />
									{s.key}
								</dt>
								<dd className="order-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums">
									{formatNumber(view.vulns[s.key])}
								</dd>
							</div>
						))}
					</dl>
				</div>
			</div>
			<Note />
		</>
	);
}

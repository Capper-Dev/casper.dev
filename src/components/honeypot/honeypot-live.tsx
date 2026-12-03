import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass } from "@/components/ui/styles";
import { DayBars, Sparkline, SplitBar } from "@/components/write-up/charts";
import { LiveAgo } from "@/components/write-up/live-ago";
import { LiveTag } from "@/components/write-up/live-tag";
import { Hint } from "@/components/write-up/term";
import { formatNumber } from "@/lib/format";
import { live } from "@/lib/honeypot";
import type { LiveHoneypot } from "@/lib/honeypot-store";
import { TopList } from "./top-list";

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

const pct = (part: number, whole: number) =>
	whole > 0 ? Math.round((part / whole) * 1000) / 10 : null;

const pctText = (n: number | null) =>
	n === null ? "—" : `${n.toLocaleString("da-DK")}%`;

function hourLabel(generatedAt: string, index: number) {
	const end = Date.parse(generatedAt) - 60 * 60 * 1000;
	const start = new Date(end - (24 - index) * 60 * 60 * 1000);
	return `${String(start.getUTCHours()).padStart(2, "0")}:00 UTC`;
}

function Footer() {
	return <p className="text-muted mt-4 text-xs">{live.footer}</p>;
}

export function HoneypotLive({ data }: { data: LiveHoneypot | null }) {
	if (!data) {
		return (
			<>
				<div className={`${cardClass} p-5`}>
					<p className="flex items-center gap-2 text-sm text-neutral-300">
						<span
							aria-hidden="true"
							className="size-1.5 rounded-full bg-neutral-600"
						/>
						{live.unavailable}
					</p>
					<p className="text-muted mt-2 text-sm">{live.unavailableNote}</p>
				</div>
				<Footer />
			</>
		);
	}

	const { stats, stale } = data;
	const funnel = stats.funnel_7d;
	const protocolTotal = stats.protocols_7d.ssh + stats.protocols_7d.telnet;

	return (
		<>
			<div className={stale ? "opacity-60" : undefined}>
				<div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
					<LiveTag stale={stale} />
					{stale && <Badge tone="warn">{live.stale}</Badge>}
					<span className="text-muted ml-auto">
						{live.updated}{" "}
						<LiveAgo
							iso={stats.generated_at}
							className="font-mono text-neutral-400"
						/>
					</span>
				</div>

				<div className={`${cardClass} overflow-x-auto p-5`}>
					<CardTitle hint="totals" stale={stale} />
					<table className="mt-3 w-full min-w-[30rem] text-sm">
						<thead>
							<tr className={labelClass}>
								<th scope="col" className="pb-2 text-left font-normal">
									<span className="sr-only">periode</span>
								</th>
								{live.totals.map((t) => (
									<th
										key={t.key}
										scope="col"
										className="pb-2 pl-2 text-right font-normal"
									>
										{t.label}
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
									{live.totals.map((t) => (
										<td
											key={t.key}
											className="py-2 pl-2 text-right text-lg text-neutral-100"
										>
											{formatNumber(stats.totals[period][t.key])}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<div className="mt-3 grid gap-3 sm:grid-cols-2">
					<div className={`${cardClass} p-5`}>
						<CardTitle hint="hourly" stale={stale} />
						<Sparkline
							label={live.hints.hourly.title}
							points={stats.hourly_24h.map((value, i) => ({
								key: String(i),
								title: hourLabel(stats.generated_at, i),
								value,
							}))}
							start={live.hourlyRange.start}
							end={live.hourlyRange.end}
						/>
					</div>
					<div className={`${cardClass} p-5`}>
						<CardTitle hint="daily" stale={stale} />
						{stats.daily_30d.length > 0 ? (
							<DayBars
								days={stats.daily_30d.map((d) => ({
									date: d.date,
									total: d.connections,
									part: d.unique_ips,
								}))}
								label={live.hints.daily.title}
								totalLabel={live.daily.total}
								partLabel={live.daily.part}
								partClass="bg-neutral-300"
							/>
						) : (
							<p className="text-muted mt-3 text-sm">{live.top.empty}</p>
						)}
					</div>
				</div>

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="protocols" stale={stale} />
					<dl className="mt-4 grid grid-cols-2 gap-4">
						{(["ssh", "telnet"] as const).map((key) => (
							<div key={key}>
								<dt className="text-muted flex items-center gap-1.5 text-xs">
									<span
										aria-hidden="true"
										className={`size-2 rounded-full ${key === "ssh" ? "bg-neutral-100" : "bg-neutral-500"}`}
									/>
									{live.protocols[key]}
								</dt>
								<dd className="mt-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums">
									{formatNumber(stats.protocols_7d[key])}
									<span className="text-muted ml-2 text-sm">
										{pctText(pct(stats.protocols_7d[key], protocolTotal))}
									</span>
								</dd>
							</div>
						))}
					</dl>
					<div className="mt-4">
						<SplitBar
							label={live.hints.protocols.title}
							parts={[
								{
									key: "ssh",
									value: stats.protocols_7d.ssh,
									className: "bg-neutral-100",
								},
								{
									key: "telnet",
									value: stats.protocols_7d.telnet,
									className: "bg-neutral-500",
								},
							]}
						/>
					</div>
				</div>

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="funnel" stale={stale} />
					<ol className="mt-4 space-y-3">
						{live.funnel.map((step, i) => {
							const value = funnel[step.key];
							const prevStep = live.funnel[i - 1];
							const prev = prevStep ? funnel[prevStep.key] : null;
							return (
								<li key={step.key}>
									<div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
										<span className="text-neutral-200">{step.label}</span>
										<span className="font-mono text-neutral-100 tabular-nums">
											{formatNumber(value)}
										</span>
									</div>
									<div
										aria-hidden="true"
										className="mt-1.5 h-2 overflow-hidden rounded-sm bg-neutral-900"
									>
										<span
											className="block h-full rounded-sm bg-neutral-300"
											style={{
												width: `${funnel.connected > 0 ? (value / funnel.connected) * 100 : 0}%`,
											}}
										/>
									</div>
									{i > 0 && (
										<p className="text-muted mt-1 font-mono text-[11px]">
											{pctText(pct(value, funnel.connected))}{" "}
											{live.funnelOfFirst}
											{prev !== null &&
												i > 1 &&
												` · ${pctText(pct(value, prev))} ${live.funnelOfPrev}`}
										</p>
									)}
								</li>
							);
						})}
					</ol>
				</div>

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="top" stale={stale} />
					<div className="mt-4 grid gap-6 sm:grid-cols-2">
						<TopList
							title={live.top.usernames}
							entries={stats.top_usernames_7d}
							empty={live.top.empty}
							expand={live.top.expand}
						/>
						<TopList
							title={live.top.passwords}
							entries={stats.top_passwords_7d}
							empty={live.top.empty}
							expand={live.top.expand}
						/>
					</div>
					<div className="mt-6">
						<TopList
							title={live.top.commands}
							entries={stats.top_commands_7d}
							empty={live.top.empty}
							expand={live.top.expand}
						/>
					</div>
				</div>

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="mitre" stale={stale} />
					{stats.mitre_7d.length === 0 ? (
						<p className="text-muted mt-3 text-sm">{live.mitreEmpty}</p>
					) : (
						<ul className="mt-4 flex flex-wrap gap-2">
							{[...stats.mitre_7d]
								.sort((x, y) => y.count - x.count)
								.map((m) => (
									<li
										key={m.id}
										className="flex items-center gap-2 rounded-sm border border-neutral-800 px-2 py-1 font-mono text-xs"
									>
										<span className="text-neutral-100">{m.id}</span>
										<span className="text-muted tabular-nums">
											{formatNumber(m.count)}
										</span>
									</li>
								))}
						</ul>
					)}
				</div>
			</div>
			<Footer />
		</>
	);
}

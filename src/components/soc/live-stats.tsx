import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass } from "@/components/ui/styles";
import { formatNumber } from "@/lib/format";
import { live } from "@/lib/soc";
import type { Levels, SocStats } from "@/lib/soc-stats";
import { RichText } from "./rich-text";
import { Hint } from "./term";

function CardTitle({ hint }: { hint: keyof typeof live.hints }) {
	const { title, body } = live.hints[hint];
	return (
		<h3 className="flex items-center gap-1 text-sm text-neutral-400">
			{title}
			<Hint title={title} body={body} />
		</h3>
	);
}

const levels: { key: keyof Levels; label: string; dot: string }[] = [
	{ key: "low", label: "lav", dot: "bg-neutral-500" },
	{ key: "medium", label: "mellem", dot: "bg-amber-400" },
	{ key: "high", label: "høj", dot: "bg-red-400" },
];

const severities: {
	key: keyof SocStats["vulnerabilities"];
	label: string;
	dot: string;
}[] = [
	{ key: "critical", label: "critical", dot: "bg-red-400" },
	{ key: "high", label: "high", dot: "bg-amber-400" },
	{ key: "medium", label: "medium", dot: "bg-neutral-500" },
	{ key: "low", label: "low", dot: "bg-neutral-700" },
];

function timeAgo(iso: string) {
	const minutes = Math.max(
		0,
		Math.floor((Date.now() - Date.parse(iso)) / 60_000),
	);
	if (minutes < 60) return `${minutes} min`;
	const hours = Math.floor(minutes / 60);
	if (hours < 48) return `${hours} t`;
	return `${Math.floor(hours / 24)} dage`;
}

function Dot({ className }: { className: string }) {
	return (
		<span
			aria-hidden="true"
			className={`size-1.5 shrink-0 rounded-full ${className}`}
		/>
	);
}

function Note() {
	return <p className="text-muted mt-4 text-xs">{live.footer}</p>;
}

export function LiveStats({
	data,
}: {
	data: { stats: SocStats; stale: boolean } | null;
}) {
	if (!data) {
		return (
			<>
				<p
					className={`flex items-center gap-2 ${cardClass} text-muted p-5 text-sm`}
				>
					<Dot className="bg-neutral-600" />
					Live-data ikke tilgængelig
				</p>
				<Note />
			</>
		);
	}

	const { stats, stale } = data;
	const tactics = [...stats.tactics_7d].sort((a, b) => b.count - a.count);
	const maxTactic = Math.max(1, ...tactics.map((t) => t.count));

	return (
		<>
			<div className={stale ? "opacity-60" : undefined}>
				<div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
					<span className="flex items-center gap-2 font-mono tracking-widest text-neutral-300 uppercase">
						<span
							aria-hidden="true"
							className={`size-2 rounded-full ${
								stale ? "bg-neutral-600" : "bg-emerald-400"
							}`}
						/>
						live
					</span>
					{stale && <Badge tone="warn">data forsinket</Badge>}
					<span className="text-muted ml-auto">
						opdateret for{" "}
						<time
							dateTime={stats.generated_at}
							className="font-mono text-neutral-400"
						>
							{timeAgo(stats.generated_at)}
						</time>{" "}
						siden
					</span>
				</div>

				<div className="grid gap-3 sm:grid-cols-3">
					<div className={`flex flex-col ${cardClass} p-5`}>
						<CardTitle hint="agents" />
						<p className="mt-auto pt-4 font-mono text-4xl font-semibold text-neutral-100 tabular-nums">
							{formatNumber(stats.agents_active)}
						</p>
					</div>

					<div className={`${cardClass} p-5 sm:col-span-2`}>
						<CardTitle hint="alerts" />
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
												{l.label}
											</span>
										</th>
									))}
								</tr>
							</thead>
							<tbody className="font-mono tabular-nums">
								{(
									[
										["24 t", stats.alerts.h24],
										["7 d", stats.alerts.d7],
									] as const
								).map(([period, counts]) => (
									<tr key={period} className="border-t border-neutral-900">
										<th
											scope="row"
											className="text-muted py-2 text-left font-normal"
										>
											{period}
										</th>
										{levels.map((l) => (
											<td
												key={l.key}
												className="py-2 text-right text-lg text-neutral-100"
											>
												{formatNumber(counts[l.key])}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				<div className={`mt-3 ${cardClass} p-5`}>
					<CardTitle hint="tactics" />
					{tactics.length === 0 ? (
						<p className="text-muted mt-3 text-sm">
							ingen taktikker observeret
						</p>
					) : (
						<ul className="mt-4 space-y-2.5">
							{tactics.map((t) => (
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
									</span>
								</li>
							))}
						</ul>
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
					<CardTitle hint="vulnerabilities" />
					<dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
						{severities.map((s) => (
							<div key={s.key} className="flex flex-col">
								<dt className="text-muted order-2 mt-1 flex items-center gap-1.5 text-xs">
									<Dot className={s.dot} />
									{s.label}
								</dt>
								<dd className="order-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums">
									{formatNumber(stats.vulnerabilities[s.key])}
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

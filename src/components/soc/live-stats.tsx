import { live } from "@/lib/soc";
import type { Levels, SocStats } from "@/lib/soc-stats";
import { RichText } from "./rich-text";

const format = new Intl.NumberFormat("da-DK");

const labelClass =
	"font-mono text-[11px] tracking-widest text-neutral-500 uppercase";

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
	return <p className="mt-4 text-xs text-neutral-500">{live.footer}</p>;
}

export function LiveStats({
	data,
}: {
	data: { stats: SocStats; stale: boolean } | null;
}) {
	if (!data) {
		return (
			<>
				<p className="flex items-center gap-2 rounded-md border border-neutral-800 p-5 text-sm text-neutral-500">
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
								stale
									? "bg-neutral-600"
									: "bg-emerald-400 motion-safe:animate-pulse"
							}`}
						/>
						live
					</span>
					{stale && (
						<span className="rounded-sm border border-amber-400/30 px-1.5 py-px font-mono text-[10px] tracking-widest text-amber-400 uppercase">
							data forsinket
						</span>
					)}
					<span className="ml-auto text-neutral-500">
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
					<div className="flex flex-col rounded-md border border-neutral-800 p-5">
						<h3 className="text-sm text-neutral-400">aktive agenter</h3>
						<p className="mt-auto pt-4 font-mono text-4xl font-semibold text-neutral-100 tabular-nums">
							{format.format(stats.agents_active)}
						</p>
					</div>

					<div className="rounded-md border border-neutral-800 p-5 sm:col-span-2">
						<h3 className="text-sm text-neutral-400">alerts</h3>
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
											className="py-2 text-left font-normal text-neutral-500"
										>
											{period}
										</th>
										{levels.map((l) => (
											<td
												key={l.key}
												className="py-2 text-right text-lg text-neutral-100"
											>
												{format.format(counts[l.key])}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				<div className="mt-3 rounded-md border border-neutral-800 p-5">
					<h3 className="text-sm text-neutral-400">mitre-taktikker · 7 d</h3>
					{tactics.length === 0 ? (
						<p className="mt-3 text-sm text-neutral-600">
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
										{format.format(t.count)}
									</span>
								</li>
							))}
						</ul>
					)}
					{live.tacticsNote && (
						<p className="mt-4 text-xs text-neutral-500">
							<RichText text={live.tacticsNote} />{" "}
							<a
								href="#tuning"
								className="text-neutral-400 underline decoration-neutral-700 underline-offset-2 transition-colors duration-200 hover:text-white"
							>
								se tuning-casen
							</a>
						</p>
					)}
				</div>

				<div className="mt-3 rounded-md border border-neutral-800 p-5">
					<h3 className="text-sm text-neutral-400">sårbarheder</h3>
					<dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
						{severities.map((s) => (
							<div key={s.key} className="flex flex-col">
								<dt className="order-2 mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
									<Dot className={s.dot} />
									{s.label}
								</dt>
								<dd className="order-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums">
									{format.format(stats.vulnerabilities[s.key])}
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

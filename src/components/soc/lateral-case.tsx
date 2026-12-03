import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/write-up/rich-text";
import { StatusBadge } from "@/components/write-up/status-badge";
import { formatNumber } from "@/lib/format";
import { lateral } from "@/lib/soc";

const fills = ["bg-neutral-200", "bg-neutral-500", "bg-neutral-700"];

const share = (count: number) => Math.round((count / lateral.total) * 100);

export function LateralCase() {
	return (
		<article id={lateral.id} className="mt-12 scroll-mt-24">
			<header className="flex flex-wrap items-center gap-3">
				<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
					{lateral.title}
				</h3>
				<StatusBadge status={lateral.status} />
			</header>
			<p className="mt-3 text-neutral-400">{lateral.intro}</p>

			<div
				role="img"
				aria-label={`${lateral.barLabel}: ${lateral.segments
					.map((s) => `${s.count} (${share(s.count)} %)`)
					.join(", ")}`}
				className="mt-6 flex h-3 gap-0.5 overflow-hidden rounded-sm"
			>
				{lateral.segments.map((s, i) => (
					<span
						key={s.id}
						title={`${formatNumber(s.count)} · ${share(s.count)} %`}
						className={`h-full ${fills[i]}`}
						style={{ flexGrow: s.count }}
					/>
				))}
			</div>

			<ul className="mt-5 space-y-4">
				{lateral.segments.map((s, i) => (
					<li
						key={s.id}
						className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 text-sm"
					>
						<span className="flex h-6 items-center gap-2 font-mono whitespace-nowrap text-neutral-100 tabular-nums">
							<span
								aria-hidden="true"
								className={`size-2 shrink-0 rounded-full ${fills[i]}`}
							/>
							{share(s.count)}%
						</span>
						<div className="min-w-0">
							<p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-neutral-200">
								<span>
									<RichText text={s.label} />
								</span>
								<span className="text-muted font-mono text-xs">
									{formatNumber(s.count)} hits
								</span>
								<Badge tone={s.verdict === "tunet" ? "ok" : "muted"}>
									{s.verdict}
								</Badge>
							</p>
							<p className="text-muted mt-1">
								<RichText text={s.body} />
							</p>
						</div>
					</li>
				))}
			</ul>

			<blockquote className="mt-8 border-l border-neutral-700 pl-4 text-neutral-200">
				{lateral.conclusion}
			</blockquote>
		</article>
	);
}

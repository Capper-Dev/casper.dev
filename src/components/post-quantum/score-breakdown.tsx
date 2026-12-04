import { cardClass, labelClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { StatusBadge } from "@/components/write-up/status-badge";
import { categories } from "@/lib/post-quantum";

export function ScoreBreakdown() {
	return (
		<ul className="space-y-3">
			{categories.map((c) => (
				<li key={c.label} className={`${cardClass} p-5`}>
					<div className="flex flex-wrap items-center gap-3">
						<h3 className={labelClass}>{c.label}</h3>
						{c.status && <StatusBadge status={c.status} />}
						<p className="ml-auto font-mono tabular-nums">
							<span className="text-xl font-semibold text-neutral-100">
								{c.score}
							</span>
							<span className="text-muted">/{c.max}</span>
						</p>
					</div>
					<div
						aria-hidden="true"
						className="mt-4 h-1 overflow-hidden rounded-full bg-neutral-900"
					>
						<div
							className="h-full rounded-full bg-neutral-300"
							style={{ width: `${(c.score / c.max) * 100}%` }}
						/>
					</div>
					<ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-neutral-300">
						{c.details.map((d) => (
							<li key={d}>
								<RichText text={d} />
							</li>
						))}
					</ul>
				</li>
			))}
		</ul>
	);
}

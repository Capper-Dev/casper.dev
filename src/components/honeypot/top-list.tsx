import { formatNumber } from "@/lib/format";
import type { TopEntry } from "@/lib/honeypot-stats";

export function TopList({
	title,
	entries,
	empty,
	expand,
}: {
	title: string;
	entries: TopEntry[];
	empty: string;
	expand: string;
}) {
	const max = Math.max(1, ...entries.map((e) => e.count));

	return (
		<div className="min-w-0">
			<h4 className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
				{title}
			</h4>
			{entries.length === 0 ? (
				<p className="text-muted mt-3 text-sm">{empty}</p>
			) : (
				<ol className="mt-3 space-y-1.5">
					{entries.map((entry) => (
						<li key={entry.value}>
							<details className="group/top">
								<summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-sm text-xs focus-visible:outline focus-visible:outline-neutral-500 [&::-webkit-details-marker]:hidden">
									<span className="relative min-w-0">
										<span
											aria-hidden="true"
											className="absolute inset-y-0 left-0 rounded-sm bg-neutral-900"
											style={{ width: `${(entry.count / max) * 100}%` }}
										/>
										<code className="relative block truncate px-1.5 py-0.5 font-mono text-neutral-200">
											{entry.value}
										</code>
									</span>
									<span className="font-mono text-neutral-400 tabular-nums">
										{formatNumber(entry.count)}
									</span>
									<span className="sr-only">{expand}</span>
								</summary>
								<code className="bg-surface-strong mt-1 block rounded-sm border border-neutral-800 px-2 py-1.5 font-mono text-xs break-all whitespace-pre-wrap text-neutral-200">
									{entry.value}
								</code>
							</details>
						</li>
					))}
				</ol>
			)}
		</div>
	);
}

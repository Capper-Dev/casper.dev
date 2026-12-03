import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatTile } from "@/components/ui/stat-tile";
import { cardClass, labelClass } from "@/components/ui/styles";
import { LiveTag } from "@/components/write-up/live-tag";
import { RichText } from "@/components/write-up/rich-text";
import { StatusBadge } from "@/components/write-up/status-badge";
import { Hint } from "@/components/write-up/term";
import { formatNumber } from "@/lib/format";
import { pipeline } from "@/lib/soc";
import type { LiveView } from "@/lib/soc-live";

export function PipelineDetails({ view }: { view: LiveView | null }) {
	const { exposure, minimization, live: liveText } = pipeline;
	const hardening = view?.hardening ?? null;
	const tiles = view && [
		{
			label: liveText.uptime,
			value:
				view.pipeline.uptime !== null
					? `${view.pipeline.uptime.toLocaleString("da-DK")}%`
					: liveText.uptimeEmpty,
		},
		{
			label: liveText.pushesToday,
			value:
				view.pipeline.pushesToday !== null
					? formatNumber(view.pipeline.pushesToday)
					: "—",
		},
		{ label: liveText.interval, value: liveText.intervals[view.version] },
	];

	return (
		<>
			<div
				className={`mt-10 flex flex-wrap items-end gap-x-6 gap-y-3 ${cardClass} p-5`}
			>
				<p className="font-mono tabular-nums">
					<span className="text-5xl font-semibold tracking-tight text-emerald-400">
						{hardening !== null ? hardening.toFixed(1) : exposure.value}
					</span>
					<span className="text-muted text-xl">/{exposure.max}</span>
				</p>
				<div className="min-w-0 flex-1 basis-56 pb-1">
					<p className="flex flex-wrap items-center gap-2 text-sm text-neutral-200">
						{exposure.label}
						{hardening !== null && view ? (
							<LiveTag stale={view.stale} />
						) : (
							<Badge tone="ok">{exposure.verdict}</Badge>
						)}
					</p>
					<p className="text-muted mt-1 text-xs">
						<RichText text={exposure.note} />{" "}
						{hardening !== null
							? liveText.hardeningLive
							: liveText.hardeningStatic}
					</p>
				</div>
			</div>

			{tiles && view && (
				<>
					<h3
						className={`${labelClass} mt-6 mb-3 flex items-center justify-between gap-2`}
					>
						<span className="flex items-center gap-1">
							{liveText.title}
							<Hint title={liveText.hint.title} body={liveText.hint.body} />
						</span>
						<LiveTag stale={view.stale} />
					</h3>
					<dl className="grid grid-cols-3 gap-3">
						{tiles.map((tile) => (
							<StatTile
								key={tile.label}
								value={tile.value}
								label={tile.label}
								size="md"
							/>
						))}
					</dl>
				</>
			)}

			<h3 className={`${labelClass} mt-10 mb-4`}>sikkerhedslag</h3>
			<ul className="space-y-2.5 text-sm text-neutral-400">
				{pipeline.layers.map((layer) => (
					<li key={layer} className="flex gap-3">
						<Check
							aria-hidden="true"
							className="mt-1 size-3.5 shrink-0 text-emerald-400"
							strokeWidth={2.5}
						/>
						<span>
							<RichText text={layer} />
						</span>
					</li>
				))}
			</ul>
			<p className="text-muted mt-5 flex flex-wrap items-start gap-x-3 gap-y-1.5 text-sm">
				<StatusBadge status="verificeret" className="mt-0.5" />
				<span className="min-w-0 flex-1 basis-60">{pipeline.tested}</span>
			</p>

			<h3 className={`${labelClass} mt-10 mb-4`}>data minimization</h3>
			<p className="text-neutral-400">
				<RichText text={minimization.intro} />
			</p>
			<div className="mt-4 grid gap-3 sm:grid-cols-2">
				{[
					{
						title: "forlader serveren",
						items: minimization.included,
						kept: false,
					},
					{ title: "bliver hjemme", items: minimization.omitted, kept: true },
				].map((group) => (
					<div key={group.title} className={`${cardClass} p-5`}>
						<h4 className="text-sm text-neutral-200">{group.title}</h4>
						<ul className="text-muted mt-3 space-y-1.5 text-sm">
							{group.items.map((item) => (
								<li key={item} className="flex gap-2">
									{group.kept ? (
										<span
											aria-hidden="true"
											className="text-muted w-3.5 shrink-0 text-center font-mono"
										>
											×
										</span>
									) : (
										<Check
											aria-hidden="true"
											className="text-muted mt-1 size-3.5 shrink-0"
										/>
									)}
									{item}
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
			<p className="text-muted mt-4 text-sm">{minimization.why}</p>

			<h3 className={`${labelClass} mt-10 mb-4`}>fundet undervejs</h3>
			<ul className="space-y-3 text-sm text-neutral-400">
				{pipeline.fixes.map((item) => (
					<li
						key={item}
						className="flex flex-wrap items-start gap-x-3 gap-y-1.5"
					>
						<StatusBadge status="fundet og rettet" className="mt-0.5" />
						<span className="min-w-0 flex-1 basis-60">
							<RichText text={item} />
						</span>
					</li>
				))}
			</ul>
		</>
	);
}

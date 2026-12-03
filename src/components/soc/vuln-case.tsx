import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { Disclosure } from "@/components/write-up/section";
import { StatusBadge } from "@/components/write-up/status-badge";
import { Stepper } from "@/components/write-up/stepper";
import { vulnCase } from "@/lib/soc";

export function VulnCase() {
	return (
		<article id={vulnCase.id} className="mt-12 scroll-mt-24">
			<header className="flex flex-wrap items-center gap-3">
				<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
					{vulnCase.title}
				</h3>
				<StatusBadge status={vulnCase.status} />
			</header>

			<h4 className={`${labelClass} mt-6 mb-3`}>{vulnCase.resultsLabel}</h4>
			<dl className="grid gap-3 sm:grid-cols-3">
				{vulnCase.results.map((r) => (
					<div key={r.label} className={`flex flex-col ${cardClass} p-4`}>
						<dt className="text-muted order-2 mt-2 text-xs">
							{r.label}
							{r.note && <span className="block">{r.note}</span>}
						</dt>
						<dd className="order-1 flex flex-wrap items-center gap-x-2 font-mono tabular-nums">
							<span className="sr-only">fra {r.before} til</span>
							<span aria-hidden="true" className="text-muted text-sm">
								{r.before}
							</span>
							<ArrowRight
								aria-hidden="true"
								className="size-3.5 shrink-0 text-neutral-600"
							/>
							<span className="text-2xl font-semibold text-neutral-100">
								{r.after}
							</span>
						</dd>
					</div>
				))}
			</dl>

			<div className="mt-6">
				<Disclosure heading="h4" title={vulnCase.stepsLabel}>
					<Stepper label={vulnCase.stepsLabel} steps={vulnCase.steps} />
				</Disclosure>
			</div>

			<div className="mt-6 rounded-md border border-amber-400/30 bg-amber-400/5 p-5">
				<p className="flex items-center gap-2">
					<Badge tone="warn">{vulnCase.risk.title}</Badge>
				</p>
				<p className="mt-3 text-sm text-neutral-300">
					<RichText text={vulnCase.risk.body} />
				</p>
			</div>

			<h4 className={`${labelClass} mt-8 mb-3`}>{vulnCase.skillsLabel}</h4>
			<ul className="flex flex-wrap gap-2">
				{vulnCase.skills.map((skill) => (
					<li
						key={skill}
						className="rounded-sm border border-neutral-800 px-2 py-0.5 font-mono text-[11px] text-neutral-400"
					>
						{skill}
					</li>
				))}
			</ul>
		</article>
	);
}

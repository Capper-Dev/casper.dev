import { StatTile } from "@/components/ui/stat-tile";
import { labelClass } from "@/components/ui/styles";
import { Disclosure } from "@/components/write-up/section";
import { StatusBadge } from "@/components/write-up/status-badge";
import { Stepper } from "@/components/write-up/stepper";
import { tuning } from "@/lib/soc";
import { LateralCase } from "./lateral-case";

export function TuningCase() {
	return (
		<>
			<article>
				<header className="flex flex-wrap items-center gap-3">
					<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
						{tuning.title}
					</h3>
					<StatusBadge status={tuning.status} />
				</header>
				<p className="text-muted mt-2 text-sm">
					regel{" "}
					<span className="font-mono text-neutral-300">{tuning.rule}</span> ·{" "}
					<span className="font-mono text-neutral-300">{tuning.technique}</span>{" "}
					· <span className="font-mono">{tuning.ruleName}</span>
				</p>
				<dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
					{tuning.facts.map((fact) => (
						<StatTile
							key={fact.label}
							value={fact.value}
							label={fact.label}
							size="md"
						/>
					))}
				</dl>
				<div className="mt-6">
					<Disclosure open heading="h4" title={tuning.stepsLabel}>
						<Stepper label={tuning.stepsLabel} steps={tuning.steps} />
					</Disclosure>
				</div>
				<blockquote className="mt-8 border-l border-neutral-700 pl-4 text-neutral-200">
					{tuning.lesson}
				</blockquote>
			</article>
			<LateralCase />
			<h3 className={`${labelClass} mt-12 mb-4`}>{tuning.relatedLabel}</h3>
			<div className="space-y-3">
				{tuning.related.map((c) => (
					<Disclosure key={c.title} title={c.title}>
						<Stepper label={c.title} steps={c.steps} />
					</Disclosure>
				))}
			</div>
		</>
	);
}

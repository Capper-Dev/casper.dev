import { StatTile } from "@/components/ui/stat-tile";
import { Disclosure } from "@/components/write-up/section";
import { StatusBadge } from "@/components/write-up/status-badge";
import { Stepper } from "@/components/write-up/stepper";
import { rootcheck } from "@/lib/honeypot";

export function RootcheckCase() {
	return (
		<article>
			<header className="flex flex-wrap items-center gap-3">
				<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
					{rootcheck.title}
				</h3>
				<StatusBadge status={rootcheck.status} />
			</header>
			<dl className="mt-5 grid grid-cols-3 gap-3">
				{rootcheck.facts.map((fact) => (
					<StatTile
						key={fact.label}
						value={fact.value}
						label={fact.label}
						size="md"
					/>
				))}
			</dl>
			<div className="mt-6">
				<Disclosure open heading="h4" title={rootcheck.stepsLabel}>
					<Stepper label={rootcheck.stepsLabel} steps={rootcheck.steps} />
				</Disclosure>
			</div>
			<blockquote className="mt-8 border-l border-neutral-700 pl-4 text-neutral-200">
				{rootcheck.lesson}
			</blockquote>
		</article>
	);
}

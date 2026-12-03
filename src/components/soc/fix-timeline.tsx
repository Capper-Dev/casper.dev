import { Disclosure } from "@/components/write-up/section";
import { StatusBadge } from "@/components/write-up/status-badge";
import { Stepper } from "@/components/write-up/stepper";
import { fixes, fixSteps } from "@/lib/soc";

export function FixTimeline() {
	return (
		<ol className="space-y-3">
			{fixes.map((f) => (
				<li key={f.problem}>
					<Disclosure
						title={f.problem}
						aside={<StatusBadge status="fundet og rettet" className="mt-1" />}
					>
						<Stepper
							label={f.problem}
							steps={[
								{ title: fixSteps.found, paragraphs: [f.found] },
								{ title: fixSteps.fix, paragraphs: [f.fix] },
							]}
						/>
					</Disclosure>
				</li>
			))}
		</ol>
	);
}

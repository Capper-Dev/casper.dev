import type { Fix } from "@/lib/write-up";
import { Disclosure } from "./section";
import { StatusBadge } from "./status-badge";
import { Stepper } from "./stepper";

export const fixSteps = { found: "opdaget", fix: "løsning" };

export function FixTimeline({ fixes }: { fixes: Fix[] }) {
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

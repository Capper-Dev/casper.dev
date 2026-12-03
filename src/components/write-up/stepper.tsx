import { pad2 } from "@/lib/format";
import type { Step } from "@/lib/write-up";
import { Paragraphs } from "./rich-text";

export function Stepper({ label, steps }: { label: string; steps: Step[] }) {
	return (
		<ol aria-label={label} className="space-y-6">
			{steps.map((step, i) => (
				<li
					key={step.title}
					className="relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-4"
				>
					{i < steps.length - 1 && (
						<span
							aria-hidden="true"
							className="absolute top-8 -bottom-5 left-[13.5px] w-px bg-neutral-800"
						/>
					)}
					<span
						aria-hidden="true"
						className="bg-canvas flex size-7 items-center justify-center rounded-sm border border-neutral-700 font-mono text-xs text-neutral-300 tabular-nums"
					>
						{pad2(i + 1)}
					</span>
					<div className="min-w-0 pt-1">
						<p className="mb-2 font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
							{step.title}
						</p>
						<Paragraphs items={step.paragraphs} />
					</div>
				</li>
			))}
		</ol>
	);
}

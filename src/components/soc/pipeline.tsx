import { ArrowDown, ArrowUp, X } from "lucide-react";
import { pipeline } from "@/lib/soc";
import { RichText } from "./rich-text";
import { cardClass } from "./section";

export function Pipeline() {
	return (
		<figure aria-labelledby="pipeline-caption">
			<div className="grid grid-cols-[1fr_auto] gap-3 sm:gap-5">
				<ol aria-label="Dataflow fra SOC-serveren til siden">
					{pipeline.steps.map((step, i) => (
						<li key={step.name}>
							<div className={`${cardClass} p-4`}>
								<p className="flex flex-wrap items-baseline gap-x-2">
									<span className="font-mono text-sm text-neutral-100">
										{step.name}
									</span>
									<span className="text-xs text-neutral-500">{step.role}</span>
								</p>
								<p className="mt-1 text-sm text-neutral-500">
									<RichText text={step.detail} />
								</p>
							</div>
							{pipeline.links[i] && (
								<p className="flex items-center gap-3 py-2.5 pl-4">
									<ArrowDown
										aria-hidden="true"
										className="size-4 shrink-0 text-neutral-500"
									/>
									<span className="font-mono text-[11px] text-neutral-400">
										{pipeline.links[i]}
									</span>
								</p>
							)}
						</li>
					))}
				</ol>
				<div
					aria-hidden="true"
					className="flex w-5 flex-col items-center gap-2 py-6"
				>
					<ArrowUp className="size-4 shrink-0 text-neutral-700" />
					<span className="w-px flex-1 border-l border-dashed border-neutral-700" />
					<X className="size-4 shrink-0 text-red-400" strokeWidth={2.5} />
					<span className="rotate-180 font-mono text-[10px] whitespace-nowrap text-red-400 [writing-mode:vertical-rl]">
						{pipeline.noReturn}
					</span>
					<span className="w-px flex-1 border-l border-dashed border-neutral-700" />
				</div>
			</div>
			<figcaption
				id="pipeline-caption"
				className="mt-4 text-sm text-neutral-500"
			>
				{pipeline.caption}
			</figcaption>
		</figure>
	);
}

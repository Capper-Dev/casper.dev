import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/write-up/rich-text";
import { StatusBadge } from "@/components/write-up/status-badge";
import { pad2 } from "@/lib/format";
import { mirai } from "@/lib/honeypot";

export function MiraiCase() {
	return (
		<article>
			<header className="flex flex-wrap items-center gap-3">
				<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
					{mirai.title}
				</h3>
				<StatusBadge status={mirai.status} />
			</header>
			<p className="mt-3 text-neutral-400">{mirai.intro}</p>

			<ol aria-label={mirai.stepsLabel} className="mt-8 space-y-6">
				{mirai.steps.map((step, i) => {
					const blocked = "blocked" in step ? step.blocked : null;
					return (
						<li
							key={step.title}
							className="relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-4"
						>
							{i < mirai.steps.length - 1 && (
								<span
									aria-hidden="true"
									className="absolute top-8 -bottom-5 left-[13.5px] w-px bg-neutral-800"
								/>
							)}
							<span
								aria-hidden="true"
								className={`bg-canvas flex size-7 items-center justify-center rounded-sm border font-mono text-xs tabular-nums ${
									blocked
										? "border-red-400/60 text-red-400"
										: "border-neutral-700 text-neutral-300"
								}`}
							>
								{pad2(i + 1)}
							</span>
							<div className="min-w-0 pt-1">
								<div className="mb-2 flex flex-wrap items-center gap-2">
									<p className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
										{step.title}
									</p>
									{step.mitre.map((id) => (
										<Badge key={id}>{id}</Badge>
									))}
									{blocked && (
										<span className="rounded-sm border border-red-400/40 px-1.5 py-px font-mono text-[10px] tracking-widest text-red-400 uppercase">
											{blocked}
										</span>
									)}
								</div>
								{step.commands.length > 0 && (
									<ul className="mb-3 flex flex-wrap gap-1.5">
										{step.commands.map((command) => (
											<li key={command} className="max-w-full">
												<code className="bg-surface-strong block rounded-sm border border-neutral-800 px-2 py-1 font-mono text-xs break-all text-neutral-200">
													{command}
												</code>
											</li>
										))}
									</ul>
								)}
								<p className="text-neutral-400">
									<RichText text={step.body} />
								</p>
							</div>
						</li>
					);
				})}
			</ol>
		</article>
	);
}

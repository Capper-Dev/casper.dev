import { mirai, terminal } from "@/lib/honeypot";

export function AttackTerminal() {
	const commands = mirai.steps.flatMap((step) => step.commands);

	return (
		<figure className="mt-8 overflow-hidden rounded-md border border-amber-400/25 bg-[#070707]">
			<div className="flex items-center justify-between gap-3 border-b border-amber-400/15 px-4 py-2.5">
				<span className="flex items-center gap-1.5" aria-hidden="true">
					<span className="size-2 rounded-full bg-neutral-800" />
					<span className="size-2 rounded-full bg-neutral-800" />
					<span className="size-2 rounded-full bg-neutral-800" />
				</span>
				<span className="truncate font-mono text-[11px] text-amber-400/80">
					{terminal.host}
				</span>
			</div>
			<pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-relaxed">
				<code>
					{commands.map((command) => (
						<span key={command} className="block">
							<span className="text-amber-400 select-none">
								{terminal.prompt}{" "}
							</span>
							<span className="text-neutral-200">{command}</span>
							{terminal.responses[command] && (
								<span className="text-muted block">
									{terminal.responses[command]}
								</span>
							)}
						</span>
					))}
					<span className="mt-2 block text-red-400">{terminal.blocked}</span>
				</code>
			</pre>
			<figcaption className="text-muted border-t border-neutral-900 px-4 py-2 font-mono text-[11px]">
				{terminal.label}
			</figcaption>
		</figure>
	);
}

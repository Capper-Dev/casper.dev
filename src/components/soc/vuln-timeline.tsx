import { RichText } from "@/components/write-up/rich-text";
import { vulnTimeline } from "@/lib/soc";

export function VulnTimeline() {
	return (
		<ol
			aria-label={vulnTimeline.label}
			className="mb-8 grid gap-5 sm:grid-cols-4 sm:gap-4"
		>
			{vulnTimeline.items.map((item) => {
				const live = "live" in item && item.live;
				return (
					<li
						key={item.when}
						className="relative border-l border-neutral-800 pl-4 sm:border-t sm:border-l-0 sm:pt-4 sm:pl-0"
					>
						<span
							aria-hidden="true"
							className={`absolute top-1.5 -left-[3.5px] size-1.5 rounded-full sm:-top-[3.5px] sm:left-0 ${
								live ? "bg-emerald-400" : "bg-neutral-500"
							}`}
						/>
						<p className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
							{item.when}
						</p>
						<p
							className={`mt-1 font-mono text-sm ${
								live ? "text-emerald-400" : "text-neutral-100"
							}`}
						>
							{item.status}
						</p>
						<p className="text-muted mt-1.5 text-xs">
							<RichText text={item.body} />
							{"href" in item && (
								<>
									{" "}
									<a
										href={item.href}
										className="text-neutral-400 underline decoration-neutral-700 underline-offset-2 transition-colors duration-200 hover:text-white focus-visible:text-white"
									>
										{vulnTimeline.linkLabel}
									</a>
								</>
							)}
						</p>
					</li>
				);
			})}
		</ol>
	);
}

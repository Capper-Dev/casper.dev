import {
	ArrowLeft,
	Inbox,
	type LucideIcon,
	Radar,
	ScanSearch,
	Wrench,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass, linkClass } from "@/components/ui/styles";
import { pad2 } from "@/lib/format";
import { minute, soc } from "@/lib/soc";
import { RichText } from "./rich-text";

const icons: Record<(typeof minute.steps)[number]["id"], LucideIcon> = {
	collect: Inbox,
	detect: Radar,
	respond: ScanSearch,
	improve: Wrench,
};

export function SocIntro() {
	return (
		<section
			data-section="overview"
			aria-labelledby="overview"
			className="motion-safe:animate-rise pt-6 lg:pt-0"
		>
			<Link
				href="/"
				className={`inline-flex items-center gap-1.5 text-sm ${linkClass}`}
			>
				<ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={2} />
				casper
			</Link>
			<h1
				id="overview"
				tabIndex={-1}
				className="mt-10 scroll-mt-20 text-5xl font-bold tracking-tight focus:outline-none md:text-6xl"
			>
				{soc.title}
			</h1>
			<p className="mt-5 text-neutral-400">
				<RichText text={soc.lede} />
			</p>
			<ul aria-label="Stack" className="mt-6 flex flex-wrap gap-2">
				{soc.stack.map((item) => (
					<li key={item}>
						<Badge>{item}</Badge>
					</li>
				))}
			</ul>

			<h2 className={`${labelClass} mt-14 mb-5`}>{minute.title}</h2>
			<ol className="grid gap-3 sm:grid-cols-2">
				{minute.steps.map((step, i) => {
					const Icon = icons[step.id];
					return (
						<li key={step.id} className={`${cardClass} p-5`}>
							<div className="flex items-center justify-between">
								<Icon
									aria-hidden="true"
									className="size-5 text-neutral-300"
									strokeWidth={1.75}
								/>
								<span
									aria-hidden="true"
									className="text-muted font-mono text-xs tabular-nums"
								>
									{pad2(i + 1)}
								</span>
							</div>
							<h3 className="mt-4 font-mono text-sm tracking-widest text-neutral-100 uppercase">
								{step.title}
							</h3>
							<p className="text-muted mt-2 text-sm">
								<RichText text={step.body} />
							</p>
						</li>
					);
				})}
			</ol>
		</section>
	);
}

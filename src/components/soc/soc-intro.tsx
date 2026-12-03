import {
	ArrowLeft,
	Check,
	Inbox,
	type LucideIcon,
	Radar,
	ScanSearch,
	Wrench,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass, linkClass } from "@/components/ui/styles";
import { LiveAgo } from "@/components/write-up/live-ago";
import { LiveTag } from "@/components/write-up/live-tag";
import { RichText } from "@/components/write-up/rich-text";
import { pad2 } from "@/lib/format";
import { live, minute, soc } from "@/lib/soc";
import { type LiveView, platformSummary } from "@/lib/soc-live";

const icons: Record<(typeof minute.steps)[number]["id"], LucideIcon> = {
	collect: Inbox,
	detect: Radar,
	respond: ScanSearch,
	improve: Wrench,
};

function HeroLive({ view }: { view: LiveView }) {
	const { agents } = view;
	const platforms = platformSummary(agents.platforms, live.platforms);

	return (
		<div
			className={`mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 ${cardClass} px-4 py-3 text-sm`}
		>
			<LiveTag stale={view.stale} />
			<span className="text-neutral-200">
				<span className="font-mono text-neutral-100">
					{agents.active}
					{agents.total !== null && ` ${live.agentsOf} ${agents.total}`}
				</span>{" "}
				{live.agentsOnline}
			</span>
			{agents.versions !== null && (
				<span
					className={`inline-flex items-center gap-1.5 ${
						agents.versions === 1 ? "text-neutral-300" : "text-amber-400"
					}`}
				>
					{agents.versions === 1 ? (
						<Check
							aria-hidden="true"
							className="size-3.5 text-emerald-400"
							strokeWidth={2.5}
						/>
					) : null}
					{agents.versions === 1 ? live.versionsSame : live.versionsDiffer}
				</span>
			)}
			{platforms && (
				<span className="text-muted font-mono text-xs">{platforms}</span>
			)}
			{view.stale && <Badge tone="warn">{live.stale}</Badge>}
			<span className="text-muted ml-auto text-xs">
				{live.updated}{" "}
				<LiveAgo
					iso={view.generatedAt}
					className="font-mono text-neutral-400"
				/>
			</span>
		</div>
	);
}

export function SocIntro({ view }: { view: LiveView | null }) {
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
			{view && <HeroLive view={view} />}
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

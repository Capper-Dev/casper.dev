import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClass, linkClass } from "@/components/ui/styles";
import { LiveAgo } from "@/components/write-up/live-ago";
import { LiveTag } from "@/components/write-up/live-tag";
import { RichText } from "@/components/write-up/rich-text";
import { formatNumber } from "@/lib/format";
import { honeypot, live } from "@/lib/honeypot";
import type { LiveHoneypot } from "@/lib/honeypot-store";

export function HoneypotIntro({ data }: { data: LiveHoneypot | null }) {
	const h24 = data?.stats.totals.h24;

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
				{honeypot.title}
			</h1>
			<p className="mt-5 text-neutral-400">
				<RichText text={honeypot.lede} />
			</p>

			{data && h24 && (
				<div
					className={`mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 ${cardClass} px-4 py-3 text-sm`}
				>
					<LiveTag stale={data.stale} />
					{live.totals
						.filter((t) => t.key === "connections" || t.key === "unique_ips")
						.map((t) => (
							<span key={t.key} className="text-neutral-200">
								<span className="font-mono text-neutral-100">
									{formatNumber(h24[t.key])}
								</span>{" "}
								{t.label} · {live.periods.h24}
							</span>
						))}
					{data.stale && <Badge tone="warn">{live.stale}</Badge>}
					<span className="text-muted ml-auto text-xs">
						{live.updated}{" "}
						<LiveAgo
							iso={data.stats.generated_at}
							className="font-mono text-neutral-400"
						/>
					</span>
				</div>
			)}

			<ul aria-label="Stack" className="mt-6 flex flex-wrap gap-2">
				{honeypot.stack.map((item) => (
					<li key={item}>
						<Badge>{item}</Badge>
					</li>
				))}
			</ul>

			<Link
				href={honeypot.socLink.href}
				className={`mt-8 inline-flex items-center gap-2 text-sm ${linkClass}`}
			>
				{honeypot.socLink.label}
				<ArrowRight aria-hidden="true" className="size-3.5" strokeWidth={2} />
			</Link>
		</section>
	);
}

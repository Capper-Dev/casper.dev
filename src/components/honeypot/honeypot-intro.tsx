import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClass, linkClass } from "@/components/ui/styles";
import { LiveAgo } from "@/components/write-up/live-ago";
import { LiveTag } from "@/components/write-up/live-tag";
import { RichText } from "@/components/write-up/rich-text";
import { formatNumber } from "@/lib/format";
import { architecture, heroStats, honeypot, live } from "@/lib/honeypot";
import type { LiveHoneypot } from "@/lib/honeypot-store";
import { AttackTerminal } from "./attack-terminal";

function telnetShare({ ssh, telnet }: { ssh: number; telnet: number }) {
	const total = ssh + telnet;
	return total > 0 ? `${Math.round((telnet / total) * 100)}%` : "—";
}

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
			<div className="mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-start lg:gap-14">
				<div>
					<p className="text-muted font-mono text-[11px] tracking-widest uppercase">
						{architecture.exposedPort} · {architecture.exposedNote}
					</p>
					<h1
						id="overview"
						tabIndex={-1}
						className="mt-3 scroll-mt-20 text-5xl font-bold tracking-tight focus:outline-none md:text-6xl"
					>
						{honeypot.title}
					</h1>
					<p className="mt-5 text-neutral-400">
						<RichText text={honeypot.lede} />
					</p>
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
						<ArrowRight
							aria-hidden="true"
							className="size-3.5"
							strokeWidth={2}
						/>
					</Link>
				</div>
				<div className="mt-8 lg:mt-2">
					<AttackTerminal />
				</div>
			</div>

			{data && h24 && (
				<div className="mt-10">
					<div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
						<LiveTag stale={data.stale} />
						{data.stale && <Badge tone="warn">{live.stale}</Badge>}
						<span className="text-muted ml-auto">
							{live.updated}{" "}
							<LiveAgo
								iso={data.stats.generated_at}
								className="font-mono text-neutral-400"
							/>
						</span>
					</div>
					<dl
						className={`mt-3 grid grid-cols-3 divide-x divide-neutral-900 ${cardClass}`}
					>
						{[
							...live.totals
								.filter(
									(t) => t.key === "connections" || t.key === "unique_ips",
								)
								.map((t) => ({
									label: `${t.label} · ${live.periods.h24}`,
									value: formatNumber(h24[t.key]),
								})),
							{
								label: heroStats.telnetShare,
								value: telnetShare(data.stats.protocols_7d),
							},
						].map((stat) => (
							<div key={stat.label} className="flex flex-col p-4 sm:p-5">
								<dt className="text-muted order-2 mt-1 text-xs">
									{stat.label}
								</dt>
								<dd className="order-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums sm:text-4xl">
									{stat.value}
								</dd>
							</div>
						))}
					</dl>
				</div>
			)}
		</section>
	);
}

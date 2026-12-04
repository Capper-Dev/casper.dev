import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass, linkClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { postQuantum, score } from "@/lib/post-quantum";

export function PqIntro() {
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
			<div className="mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end lg:gap-14">
				<div>
					<p className={labelClass}>{postQuantum.eyebrow}</p>
					<h1
						id="overview"
						tabIndex={-1}
						className="mt-3 scroll-mt-20 text-5xl font-bold tracking-tight focus:outline-none md:text-6xl"
					>
						{postQuantum.title}
					</h1>
					<p className="mt-5 text-neutral-400">
						<RichText text={postQuantum.lede} />
					</p>
					<ul aria-label="Stack" className="mt-6 flex flex-wrap gap-2">
						{postQuantum.stack.map((item) => (
							<li key={item}>
								<Badge>{item}</Badge>
							</li>
						))}
					</ul>
				</div>

				<figure className={`mt-10 ${cardClass} p-6 lg:mt-0`}>
					<figcaption className="flex items-baseline justify-between gap-3">
						<span className={labelClass}>{score.label}</span>
						<time dateTime={score.date} className="text-muted text-xs">
							{score.dateLabel}
						</time>
					</figcaption>
					<p className="mt-6 flex items-center gap-3 font-mono tabular-nums">
						<span className="sr-only">
							fra {score.before.score} til {score.after.score} ud af {score.max}
						</span>
						<span aria-hidden="true" className="text-muted text-2xl">
							{score.before.score}
						</span>
						<ArrowRight
							aria-hidden="true"
							className="size-4 shrink-0 text-neutral-600"
						/>
						<span
							aria-hidden="true"
							className="text-6xl font-semibold tracking-tight text-neutral-100"
						>
							{score.after.score}
						</span>
						<span aria-hidden="true" className="text-muted self-end pb-2">
							/{score.max}
						</span>
					</p>
					<p className="mt-3 flex flex-wrap items-center gap-2 text-xs">
						<Badge>{score.before.grade}</Badge>
						<ArrowRight
							aria-hidden="true"
							className="size-3 shrink-0 text-neutral-600"
						/>
						<Badge tone="strong">{score.after.grade}</Badge>
						<span className="text-muted">{score.change}</span>
					</p>
					<a
						href={score.link.href}
						target="_blank"
						rel="noopener noreferrer"
						className={`mt-6 inline-flex items-center gap-1.5 text-sm ${linkClass}`}
					>
						{score.link.label}
						<ArrowUpRight
							aria-hidden="true"
							className="size-3.5"
							strokeWidth={2}
						/>
					</a>
				</figure>
			</div>
		</section>
	);
}

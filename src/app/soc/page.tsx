import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Architecture } from "@/components/soc/architecture";
import { LiveStats } from "@/components/soc/live-stats";
import { RichText } from "@/components/soc/rich-text";
import {
	beforeAfter,
	detections,
	roadmap,
	security,
	soc,
	stats,
	type Tone,
	writeups,
} from "@/lib/soc";
import { readStats } from "@/lib/soc-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: soc.title,
	description: soc.summary,
	alternates: { canonical: "/soc" },
};

const STAGGER_MS = 120;

const toneText: Record<Tone, string> = {
	ok: "text-emerald-400",
	warn: "text-amber-400",
	alert: "text-red-400",
};

const toneDot: Record<Tone, string> = {
	ok: "bg-emerald-400",
	warn: "bg-amber-400",
	alert: "bg-red-400",
};

const format = new Intl.NumberFormat("da-DK");

const labelClass =
	"font-mono text-[11px] tracking-widest text-neutral-500 uppercase";

const badgeClass =
	"rounded-sm border border-neutral-800 px-1.5 py-px font-mono text-[10px] tracking-widest text-neutral-500 uppercase";

function Section({
	id,
	title,
	index,
	children,
}: {
	id: string;
	title: string;
	index: number;
	children: ReactNode;
}) {
	return (
		<section
			aria-labelledby={id}
			className="motion-safe:animate-rise-sm mt-16"
			style={{ animationDelay: `${(index + 2) * STAGGER_MS}ms` }}
		>
			<h2 id={id} className={`${labelClass} mb-6`}>
				{title}
			</h2>
			{children}
		</section>
	);
}

function BeforeAfterCard({ item }: { item: (typeof beforeAfter)[number] }) {
	const measured = item.after !== null;
	const reduction =
		item.after !== null && item.before > 0
			? Math.round((1 - item.after / item.before) * 100)
			: null;

	return (
		<div className="rounded-md border border-neutral-800 p-5">
			<h3 className="text-sm text-neutral-400">{item.label}</h3>
			<p className="mt-4 flex items-center gap-3 font-mono tabular-nums">
				<span className="sr-only">
					{`${format.format(item.before)} før patching, ${
						item.after !== null
							? `${format.format(item.after)} efter patching`
							: "efter patching endnu ikke målt"
					}`}
				</span>
				<span
					aria-hidden="true"
					className={`text-4xl font-semibold tracking-tight sm:text-5xl ${
						item.tone ? toneText[item.tone] : "text-neutral-200"
					} ${measured ? "opacity-60" : ""}`}
				>
					{format.format(item.before)}
				</span>
				<ArrowRight
					aria-hidden="true"
					className="size-5 shrink-0 text-neutral-600"
				/>
				<span
					aria-hidden="true"
					className={`text-4xl font-semibold tracking-tight sm:text-5xl ${
						measured ? "text-white" : "text-neutral-700"
					}`}
				>
					{item.after !== null ? format.format(item.after) : "—"}
				</span>
			</p>
			<p className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
				før → efter patching
				{reduction !== null ? (
					<span className="font-mono text-emerald-400">−{reduction}%</span>
				) : (
					<span className={badgeClass}>måles</span>
				)}
			</p>
		</div>
	);
}

export default async function SocPage() {
	const live = await readStats();

	return (
		<main lang="da" className="px-6 py-16">
			<div className="mx-auto w-full max-w-2xl">
				<header className="motion-safe:animate-rise">
					<Link
						href="/"
						className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors duration-200 hover:text-white focus-visible:text-white"
					>
						<ArrowLeft className="size-3.5" strokeWidth={2} />
						casper
					</Link>
					<h1 className="mt-10 text-5xl font-bold tracking-tight md:text-6xl">
						{soc.title}
					</h1>
					<p className="mt-5 text-neutral-400">{soc.summary}</p>
					<ul aria-label="Stack" className="mt-6 flex flex-wrap gap-2">
						{soc.stack.map((item) => (
							<li key={item} className={badgeClass}>
								{item}
							</li>
						))}
					</ul>
				</header>

				<Section id="architecture" title="arkitektur" index={1}>
					<div className="rounded-md border border-neutral-800 p-4 sm:p-6">
						<Architecture />
					</div>
				</Section>

				<Section id="live" title="live fra mit SOC" index={2}>
					<LiveStats data={live} />
				</Section>

				<Section id="numbers" title="i tal" index={3}>
					<div className="grid gap-3 sm:grid-cols-2">
						{beforeAfter.map((item) => (
							<BeforeAfterCard key={item.label} item={item} />
						))}
					</div>
					<dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
						{stats.map((stat) => (
							<div
								key={stat.label}
								className="flex flex-col rounded-md border border-neutral-800 p-4"
							>
								<dt className="order-2 mt-2 text-xs text-neutral-500">
									{stat.label}
									{stat.detail && (
										<span className="mt-0.5 block font-mono text-[10px] text-neutral-600">
											{stat.detail}
										</span>
									)}
								</dt>
								<dd
									className={`order-1 font-mono text-3xl font-semibold tabular-nums ${
										stat.tone ? toneText[stat.tone] : "text-neutral-100"
									}`}
								>
									{format.format(stat.value)}
								</dd>
							</div>
						))}
					</dl>
				</Section>

				<Section id="security" title="sikkerhedsdesign" index={4}>
					<ul className="grid gap-3 sm:grid-cols-2">
						{security.map((item) => (
							<li
								key={item.title}
								className="rounded-md border border-neutral-800 p-5"
							>
								<h3 className="flex flex-wrap items-center gap-2 text-sm font-medium text-neutral-100">
									<span
										aria-hidden="true"
										className={`size-1.5 rounded-full ${toneDot.ok}`}
									/>
									{item.title}
									{item.note && (
										<span className="ml-auto rounded-sm border border-amber-400/30 px-1.5 py-px font-mono text-[10px] tracking-widest text-amber-400 uppercase">
											{item.note}
										</span>
									)}
								</h3>
								<p className="mt-2 text-sm text-neutral-500">
									<RichText text={item.body} />
								</p>
							</li>
						))}
					</ul>
				</Section>

				<Section id="detections" title="detections" index={5}>
					<div className="overflow-x-auto rounded-md border border-neutral-800">
						<table className="w-full min-w-[640px] text-left text-sm">
							<thead className="border-b border-neutral-800">
								<tr className={labelClass}>
									<th scope="col" className="px-4 py-3 font-normal">
										test
									</th>
									<th scope="col" className="px-4 py-3 font-normal">
										mitre-teknik
									</th>
									<th scope="col" className="px-4 py-3 font-normal">
										regel
									</th>
									<th scope="col" className="px-4 py-3 font-normal">
										niveau
									</th>
									<th scope="col" className="px-4 py-3 font-normal">
										resultat
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-neutral-900">
								{detections.map((d) => (
									<tr key={`${d.technique.id}-${d.rule}`} className="align-top">
										<td className="px-4 py-3 text-neutral-400">
											<RichText text={d.test} />
										</td>
										<td className="px-4 py-3">
											<span className="inline-flex flex-col gap-1">
												<span className="w-fit rounded-sm border border-neutral-700 px-1.5 py-px font-mono text-xs text-neutral-200">
													{d.technique.id}
												</span>
												<span className="text-xs text-neutral-500">
													{d.technique.name}
												</span>
											</span>
										</td>
										<td className="px-4 py-3 font-mono text-neutral-300">
											{d.rule}
										</td>
										<td className="px-4 py-3 font-mono text-neutral-300">
											{d.level}
										</td>
										<td
											className={`px-4 py-3 whitespace-nowrap ${toneText[d.tone]}`}
										>
											{d.result}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</Section>

				<Section id="writeups" title="write-ups" index={6}>
					<div className="space-y-12">
						{writeups.map((w) => (
							<article key={w.title}>
								<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
									{w.title}
								</h3>
								<div className="mt-4 space-y-4 text-neutral-400">
									{w.paragraphs.map((p) => (
										<p key={p}>
											<RichText text={p} />
										</p>
									))}
								</div>
							</article>
						))}
					</div>
				</Section>

				<Section id="roadmap" title="roadmap" index={7}>
					<ul className="space-y-2">
						{roadmap.map((item) => (
							<li
								key={item.title}
								className="flex items-center gap-3 text-sm text-neutral-500"
							>
								<span
									aria-hidden="true"
									className="size-1 rounded-full bg-neutral-700"
								/>
								{item.title}
								<span className={badgeClass}>{item.status}</span>
							</li>
						))}
					</ul>
				</Section>
			</div>
		</main>
	);
}

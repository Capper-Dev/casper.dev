import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Architecture } from "@/components/soc/architecture";
import { LiveStats } from "@/components/soc/live-stats";
import { Pipeline } from "@/components/soc/pipeline";
import { RichText } from "@/components/soc/rich-text";
import {
	badgeClass,
	cardClass,
	Disclosure,
	labelClass,
	Section,
} from "@/components/soc/section";
import { StatusBadge } from "@/components/soc/status-badge";
import {
	detectionNote,
	detections,
	fixes,
	limitations,
	ops,
	pipeline,
	roadmap,
	type Status,
	security,
	soc,
	stats,
	type Tone,
	tuning,
	vulnerabilities,
} from "@/lib/soc";
import { readStats } from "@/lib/soc-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: soc.title,
	description: soc.summary,
	alternates: { canonical: "/soc" },
};

const toneText: Record<Tone, string> = {
	ok: "text-emerald-400",
	warn: "text-amber-400",
	alert: "text-red-400",
};

const format = new Intl.NumberFormat("da-DK");

const thClass = "px-4 py-3 font-normal whitespace-nowrap";

function Paragraphs({ items }: { items: string[] }) {
	return (
		<div className="space-y-4 text-neutral-400">
			{items.map((p) => (
				<p key={p}>
					<RichText text={p} />
				</p>
			))}
		</div>
	);
}

function BeforeAfterCard({
	item,
}: {
	item: { label: string; before: number; after: number | null; tone?: Tone };
}) {
	const measured = item.after !== null;
	const reduction =
		item.after !== null && item.before > 0
			? Math.round((1 - item.after / item.before) * 100)
			: null;
	const tone = item.tone ? toneText[item.tone] : "text-neutral-200";

	return (
		<div className={`${cardClass} p-5`}>
			<h3 className="text-sm text-neutral-400">{item.label}</h3>
			<p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
				<span className="sr-only">
					{`${format.format(item.before)} før patching, ${
						item.after !== null
							? `${format.format(item.after)} efter patching`
							: "efter patching endnu ikke målt"
					}`}
				</span>
				<span
					aria-hidden="true"
					className={`text-4xl font-semibold tracking-tight ${tone} ${
						measured ? "opacity-60" : ""
					}`}
				>
					{format.format(item.before)}
				</span>
				<ArrowRight
					aria-hidden="true"
					className="size-5 shrink-0 text-neutral-600"
				/>
				<span
					aria-hidden="true"
					className={`text-4xl font-semibold tracking-tight ${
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

function CardGrid({
	items,
}: {
	items: { title: string; body: string; status?: Status }[];
}) {
	return (
		<ul className="grid gap-3 sm:grid-cols-2">
			{items.map((item) => (
				<li key={item.title} className={`${cardClass} p-5`}>
					<div className="flex items-start justify-between gap-3">
						<h3 className="min-w-0 text-sm font-medium text-neutral-100">
							{item.title}
						</h3>
						{item.status && (
							<StatusBadge status={item.status} className="mt-px" />
						)}
					</div>
					<p className="mt-2 text-sm text-neutral-500">
						<RichText text={item.body} />
					</p>
				</li>
			))}
		</ul>
	);
}

function Bullet() {
	return (
		<span
			aria-hidden="true"
			className="mt-2.5 size-1 shrink-0 rounded-full bg-neutral-700"
		/>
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
					<div className={`${cardClass} p-4 sm:p-6`}>
						<Architecture />
					</div>
				</Section>

				<Section id="security" title="sikkerhedsdesign" index={2}>
					<CardGrid items={security} />
					<h3 className={`${labelClass} mt-8 mb-3`}>drift</h3>
					<ul className="space-y-1.5 text-sm text-neutral-500">
						{ops.map((item) => (
							<li key={item} className="flex gap-3">
								<Bullet />
								<span>
									<RichText text={item} />
								</span>
							</li>
						))}
					</ul>
				</Section>

				<Section id="live" title="live fra mit SOC" index={3}>
					<LiveStats data={live} />
				</Section>

				<Section id="numbers" title="i tal" index={4}>
					<div className="grid gap-3 sm:grid-cols-2">
						{vulnerabilities.comparisons.map((item) => (
							<BeforeAfterCard key={item.label} item={item} />
						))}
					</div>
					<p className="mt-3 text-xs text-neutral-500">
						{vulnerabilities.baseline} {vulnerabilities.caveat}
					</p>

					<div className={`mt-6 overflow-x-auto ${cardClass}`}>
						<table className="w-full text-left text-sm">
							<caption className="sr-only">
								Sårbarheder pr. severity før og efter patching
							</caption>
							<thead className="border-b border-neutral-800">
								<tr className={labelClass}>
									<th scope="col" className={thClass}>
										severity
									</th>
									<th scope="col" className={`${thClass} text-right`}>
										baseline
									</th>
									<th scope="col" className={`${thClass} text-right`}>
										efter
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-neutral-900 font-mono tabular-nums">
								{vulnerabilities.bySeverity.map((row) => (
									<tr key={row.severity}>
										<th
											scope="row"
											className="px-4 py-2.5 text-left font-normal text-neutral-400"
										>
											{row.severity}
										</th>
										<td className="px-4 py-2.5 text-right text-neutral-500">
											{format.format(row.before)}
										</td>
										<td className="px-4 py-2.5 text-right text-neutral-100">
											{row.after !== null ? (
												format.format(row.after)
											) : (
												<>
													<span aria-hidden="true" className="text-neutral-700">
														—
													</span>
													<span className="sr-only">ikke målt</span>
												</>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
						{stats.map((stat) => (
							<div
								key={stat.label}
								className={`flex flex-col ${cardClass} p-4 last:col-span-2 sm:last:col-span-1`}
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

					<div className="mt-6">
						<Disclosure
							summary={
								<span className="font-medium">
									{vulnerabilities.writeup.title}
								</span>
							}
						>
							<Paragraphs items={vulnerabilities.writeup.paragraphs} />
						</Disclosure>
					</div>
				</Section>

				<Section id="detections" title="detections" index={5}>
					<div className={`overflow-x-auto ${cardClass}`}>
						<table className="w-full min-w-[600px] text-left text-sm">
							<thead className="border-b border-neutral-800">
								<tr className={labelClass}>
									<th scope="col" className={thClass}>
										test
									</th>
									<th scope="col" className={thClass}>
										mitre-teknik
									</th>
									<th scope="col" className={thClass}>
										regel
									</th>
									<th scope="col" className={thClass}>
										niveau
									</th>
									<th scope="col" className={thClass}>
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
										<td className="px-4 py-3">
											<span className="flex flex-col items-start gap-1.5">
												<StatusBadge status={d.status} />
												<span className="whitespace-nowrap text-neutral-300">
													{d.result}
												</span>
											</span>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p className="mt-4 text-sm text-neutral-500">
						<RichText text={detectionNote} />
					</p>
				</Section>

				<Section id="tuning" title="tuning-case" index={6}>
					<article>
						<header className="flex flex-wrap items-center gap-3">
							<h3 className="text-xl font-semibold tracking-tight text-neutral-100">
								{tuning.title}
							</h3>
							<StatusBadge status={tuning.status} />
						</header>
						<p className="mt-2 text-sm text-neutral-500">
							regel{" "}
							<span className="font-mono text-neutral-300">{tuning.rule}</span>{" "}
							·{" "}
							<span className="font-mono text-neutral-300">
								{tuning.technique}
							</span>{" "}
							· <span className="font-mono">{tuning.ruleName}</span>
						</p>
						<dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
							{tuning.facts.map((fact) => (
								<div
									key={fact.label}
									className={`flex flex-col ${cardClass} p-4`}
								>
									<dt className="order-2 mt-2 text-xs text-neutral-500">
										{fact.label}
									</dt>
									<dd className="order-1 font-mono text-2xl font-semibold text-neutral-100 tabular-nums">
										{fact.value}
									</dd>
								</div>
							))}
						</dl>
						<ol aria-label="Triage" className="mt-8 space-y-8">
							{tuning.sections.map((s, i) => (
								<li key={s.title}>
									<h4 className="mb-3 flex items-baseline gap-3 font-medium text-neutral-200">
										<span
											aria-hidden="true"
											className="font-mono text-xs text-neutral-600 tabular-nums"
										>
											{String(i + 1).padStart(2, "0")}
										</span>
										{s.title}
									</h4>
									<Paragraphs items={s.paragraphs} />
								</li>
							))}
						</ol>
						<blockquote className="mt-8 border-l border-neutral-700 pl-4 text-neutral-200">
							{tuning.lesson}
						</blockquote>
					</article>
					<div className="mt-8 space-y-3">
						{tuning.related.map((r) => (
							<Disclosure
								key={r.title}
								summary={<span className="font-medium">{r.title}</span>}
							>
								<Paragraphs items={r.paragraphs} />
							</Disclosure>
						))}
					</div>
				</Section>

				<Section
					id="pipeline"
					title="live-data-pipeline"
					index={7}
					intro={pipeline.intro}
				>
					<Pipeline />

					<div
						className={`mt-8 flex flex-wrap items-end gap-x-6 gap-y-3 ${cardClass} p-5`}
					>
						<p className="font-mono tabular-nums">
							<span className="text-5xl font-semibold tracking-tight text-emerald-400">
								{pipeline.exposure.value}
							</span>
							<span className="text-xl text-neutral-600">
								/{pipeline.exposure.max}
							</span>
						</p>
						<div className="min-w-0 flex-1 basis-56 pb-1">
							<p className="flex items-center gap-2 text-sm text-neutral-200">
								{pipeline.exposure.label}
								<span className="rounded-sm border border-emerald-400/30 px-1.5 py-px font-mono text-[10px] tracking-widest text-emerald-400 uppercase">
									{pipeline.exposure.verdict}
								</span>
							</p>
							<p className="mt-1 text-xs text-neutral-500">
								<RichText text={pipeline.exposure.note} />
							</p>
						</div>
					</div>

					<h3 className={`${labelClass} mt-10 mb-4`}>sikkerhedslag</h3>
					<ul className="space-y-2.5 text-sm text-neutral-400">
						{pipeline.layers.map((layer) => (
							<li key={layer} className="flex gap-3">
								<Check
									aria-hidden="true"
									className="mt-1 size-3.5 shrink-0 text-emerald-400"
									strokeWidth={2.5}
								/>
								<span>
									<RichText text={layer} />
								</span>
							</li>
						))}
					</ul>
					<p className="mt-5 flex flex-wrap items-start gap-x-3 gap-y-1.5 text-sm text-neutral-500">
						<StatusBadge status="verificeret" className="mt-0.5" />
						<span className="min-w-0 flex-1 basis-60">{pipeline.tested}</span>
					</p>

					<h3 className={`${labelClass} mt-10 mb-4`}>data minimization</h3>
					<p className="text-neutral-400">{pipeline.minimization.intro}</p>
					<div className="mt-4 grid gap-3 sm:grid-cols-2">
						<div className={`${cardClass} p-5`}>
							<h4 className="text-sm text-neutral-200">forlader serveren</h4>
							<ul className="mt-3 space-y-1.5 text-sm text-neutral-500">
								{pipeline.minimization.included.map((item) => (
									<li key={item} className="flex gap-2">
										<Check
											aria-hidden="true"
											className="mt-1 size-3.5 shrink-0 text-neutral-500"
										/>
										{item}
									</li>
								))}
							</ul>
						</div>
						<div className={`${cardClass} p-5`}>
							<h4 className="text-sm text-neutral-200">bliver hjemme</h4>
							<ul className="mt-3 space-y-1.5 text-sm text-neutral-500">
								{pipeline.minimization.omitted.map((item) => (
									<li key={item} className="flex gap-2">
										<span
											aria-hidden="true"
											className="w-3.5 shrink-0 text-center font-mono text-neutral-600"
										>
											×
										</span>
										{item}
									</li>
								))}
							</ul>
						</div>
					</div>
					<p className="mt-4 text-sm text-neutral-500">
						{pipeline.minimization.why}
					</p>

					<h3 className={`${labelClass} mt-10 mb-4`}>fundet undervejs</h3>
					<ul className="space-y-3 text-sm text-neutral-400">
						{pipeline.fixes.map((item) => (
							<li
								key={item}
								className="flex flex-wrap items-start gap-x-3 gap-y-1.5"
							>
								<StatusBadge status="fundet og rettet" className="mt-0.5" />
								<span className="min-w-0 flex-1 basis-60">
									<RichText text={item} />
								</span>
							</li>
						))}
					</ul>
				</Section>

				<Section id="fixed" title="fundet og rettet" index={8}>
					<ol className="space-y-8 border-l border-neutral-800 pl-6">
						{fixes.map((f) => (
							<li key={f.problem} className="relative">
								<span
									aria-hidden="true"
									className="absolute top-2 -left-[27.5px] size-1.5 rounded-full bg-neutral-300"
								/>
								<div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
									<h3 className="min-w-0 flex-1 basis-60 font-medium text-neutral-100">
										{f.problem}
									</h3>
									<StatusBadge status="fundet og rettet" className="mt-1" />
								</div>
								<dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[5.5rem_1fr] sm:gap-y-2">
									<dt className={`${labelClass} sm:pt-0.5`}>opdaget</dt>
									<dd className="text-neutral-500">
										<RichText text={f.found} />
									</dd>
									<dt className={`${labelClass} mt-2 sm:mt-0 sm:pt-0.5`}>
										løsning
									</dt>
									<dd className="text-neutral-400">
										<RichText text={f.fix} />
									</dd>
								</dl>
							</li>
						))}
					</ol>
				</Section>

				<Section
					id="limitations"
					title="begrænsninger og accepteret risiko"
					index={9}
				>
					<CardGrid items={limitations} />
				</Section>

				<Section id="roadmap" title="roadmap" index={10}>
					<ul className="space-y-2.5">
						{roadmap.map((item) => (
							<li
								key={item.title}
								className="flex items-start justify-between gap-4 text-sm text-neutral-500"
							>
								<span className="flex gap-3">
									<Bullet />
									<span>
										<RichText text={item.title} />
									</span>
								</span>
								<StatusBadge status={item.status} className="mt-0.5" />
							</li>
						))}
					</ul>
				</Section>
			</div>
		</main>
	);
}

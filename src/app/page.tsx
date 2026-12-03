import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { LocalTime } from "@/components/home/local-time";
import { StackArt } from "@/components/home/stack-art";
import { Badge } from "@/components/ui/badge";
import { contacts, projects } from "@/lib/content";

const STAGGER_MS = 90;

function destination(href: string) {
	if (href.startsWith("/")) return `casper.dev${href}`;
	if (href.startsWith("mailto:")) return href.slice("mailto:".length);
	const url = new URL(href);
	return (url.hostname + url.pathname).replace(/^www\./, "").replace(/\/$/, "");
}

function Section({
	label,
	step,
	children,
}: {
	label: string;
	step: number;
	children: ReactNode;
}) {
	return (
		<section
			className="motion-safe:animate-rise-sm grid gap-3 sm:grid-cols-[7rem_1fr] sm:gap-6"
			style={{ animationDelay: `${step * STAGGER_MS}ms` }}
		>
			<h2 className="text-muted pt-0.5 font-mono text-[11px] tracking-widest uppercase sm:pt-2.5">
				{label}
			</h2>
			{children}
		</section>
	);
}

function Row({
	href,
	title,
	meta,
	badge,
}: {
	href: string;
	title: string;
	meta: string;
	badge?: ReactNode;
}) {
	const internal = href.startsWith("/");
	const external = href.startsWith("http");
	const Arrow = internal ? ArrowRight : ArrowUpRight;
	return (
		<li>
			<a
				href={href}
				target={external ? "_blank" : undefined}
				rel={external ? "noopener noreferrer" : undefined}
				className="group flex items-baseline gap-3 py-2 text-neutral-200 transition-opacity duration-300 focus-visible:outline-none"
			>
				<span className="flex shrink-0 items-center gap-2 decoration-neutral-600 underline-offset-4 group-hover:underline group-focus-visible:underline">
					{title}
					{badge}
				</span>
				<span
					aria-hidden="true"
					className="mx-1 h-px flex-1 translate-y-[-0.3em] bg-neutral-900"
				/>
				<span className="text-muted flex min-w-0 items-center gap-1.5 font-mono text-[11px]">
					<span className="hidden truncate sm:inline">{meta}</span>
					<Arrow
						className="size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
						strokeWidth={2}
					/>
				</span>
			</a>
		</li>
	);
}

export default function HomePage() {
	return (
		<main className="home mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-6 pt-[18vh] pb-12">
			<header className="motion-safe:animate-rise grid gap-3 sm:grid-cols-[7rem_1fr] sm:gap-6">
				<div className="text-muted hidden font-mono text-[11px] tracking-widest uppercase sm:block sm:pt-3">
					casper.dev
				</div>
				<div className="flex items-start justify-between gap-6">
					<div>
						<h1 className="text-3xl font-semibold tracking-tight">casper</h1>
						<p className="text-muted mt-4 max-w-sm leading-relaxed">
							Self-taught developer &amp; designer from Denmark, building web
							apps with React, TypeScript and Next.js.
						</p>
					</div>
					<StackArt className="-mt-8 hidden w-36 shrink-0 sm:block" />
				</div>
			</header>

			<div className="mt-16 space-y-12">
				<Section label="Projects" step={2}>
					<ul className="dim-list">
						{projects.map((p) => (
							<Row
								key={p.title}
								href={p.href}
								title={p.title}
								meta={destination(p.href)}
								badge={p.private && <Badge>private</Badge>}
							/>
						))}
					</ul>
				</Section>

				<Section label="Contact" step={3}>
					<ul className="dim-list">
						{contacts.map((c) => (
							<Row
								key={c.label}
								href={c.href}
								title={c.label.toLowerCase()}
								meta={destination(c.href)}
							/>
						))}
					</ul>
				</Section>
			</div>

			<footer
				className="motion-safe:animate-rise-sm text-muted mt-auto grid gap-3 pt-20 font-mono text-[11px] tracking-widest uppercase sm:grid-cols-[7rem_1fr] sm:gap-6"
				style={{ animationDelay: `${4 * STAGGER_MS}ms` }}
			>
				<span className="hidden sm:block">Local</span>
				<span>
					Denmark · <LocalTime />
				</span>
			</footer>
		</main>
	);
}

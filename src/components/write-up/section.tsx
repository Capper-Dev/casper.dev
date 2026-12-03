import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cardClass, labelClass } from "@/components/ui/styles";
import { pad2 } from "@/lib/format";
import type { Explain } from "@/lib/write-up";
import { RichText } from "./rich-text";

const STAGGER_MS = 120;
const MAX_STAGGER = 5;

function ExplainList({ what, why, how }: Explain) {
	const rows = [
		{ label: "hvad", text: what, className: "text-base text-neutral-100" },
		{ label: "hvorfor", text: why, className: "text-neutral-400" },
		{ label: "hvordan", text: how, className: "text-neutral-400" },
	];
	return (
		<dl className="mb-8 grid gap-x-5 gap-y-1 border-l border-neutral-800 pl-4 text-sm sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-y-2.5">
			{rows.map((row) => (
				<div key={row.label} className="contents">
					<dt className={`${labelClass} mt-2 sm:mt-0 sm:pt-[3px]`}>
						{row.label}
					</dt>
					<dd className={row.className}>
						<RichText text={row.text} />
					</dd>
				</div>
			))}
		</dl>
	);
}

export function Section({
	id,
	title,
	index,
	explain,
	children,
}: {
	id: string;
	title: string;
	index: number;
	explain?: Explain;
	children: ReactNode;
}) {
	return (
		<section
			data-section={id}
			aria-labelledby={id}
			className="motion-safe:animate-rise-sm mt-24"
			style={{
				animationDelay: `${(Math.min(index, MAX_STAGGER) + 2) * STAGGER_MS}ms`,
			}}
		>
			<h2
				id={id}
				tabIndex={-1}
				className="mb-6 flex scroll-mt-20 gap-3 font-mono text-[11px] tracking-widest text-neutral-300 uppercase focus:outline-none lg:scroll-mt-12"
			>
				<span aria-hidden="true" className="text-muted">
					{pad2(index)}
				</span>
				{title}
			</h2>
			{explain && <ExplainList {...explain} />}
			{children}
		</section>
	);
}

export function Disclosure({
	title,
	heading: Heading = "h3",
	aside,
	open,
	children,
}: {
	title: string;
	heading?: "h3" | "h4";
	aside?: ReactNode;
	open?: boolean;
	children: ReactNode;
}) {
	return (
		<details open={open} className={`group ${cardClass}`}>
			<summary className="flex cursor-pointer list-none items-start gap-2 p-5 text-neutral-100 transition-colors duration-200 hover:text-white [&::-webkit-details-marker]:hidden">
				<ChevronRight
					aria-hidden="true"
					className="text-muted mt-1 size-4 shrink-0 transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none"
				/>
				<span className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
					<Heading className="min-w-0 flex-1 basis-56 font-medium">
						{title}
					</Heading>
					{aside}
				</span>
			</summary>
			<div className="px-5 pb-5">{children}</div>
		</details>
	);
}

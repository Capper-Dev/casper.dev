import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

const STAGGER_MS = 120;
const MAX_STAGGER = 5;

export const labelClass =
	"font-mono text-[11px] tracking-widest text-neutral-500 uppercase";

export const badgeClass =
	"rounded-sm border border-neutral-800 px-1.5 py-px font-mono text-[10px] tracking-widest text-neutral-500 uppercase";

export const cardClass = "rounded-md border border-neutral-800";

export function Section({
	id,
	title,
	index,
	intro,
	children,
}: {
	id: string;
	title: string;
	index: number;
	intro?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section
			aria-labelledby={id}
			className="motion-safe:animate-rise-sm mt-20"
			style={{
				animationDelay: `${(Math.min(index, MAX_STAGGER) + 2) * STAGGER_MS}ms`,
			}}
		>
			<h2 id={id} className={`${labelClass} mb-6 scroll-mt-8`}>
				{title}
			</h2>
			{intro && <p className="-mt-2 mb-6 text-neutral-400">{intro}</p>}
			{children}
		</section>
	);
}

export function Disclosure({
	summary,
	children,
}: {
	summary: ReactNode;
	children: ReactNode;
}) {
	return (
		<details className={`group ${cardClass}`}>
			<summary className="flex cursor-pointer list-none items-center gap-2 p-5 text-neutral-100 transition-colors duration-200 hover:text-white [&::-webkit-details-marker]:hidden">
				<ChevronRight
					aria-hidden="true"
					className="size-4 shrink-0 text-neutral-500 transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none"
				/>
				{summary}
			</summary>
			<div className="px-5 pb-5">{children}</div>
		</details>
	);
}

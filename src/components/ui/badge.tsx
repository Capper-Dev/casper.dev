import type { ReactNode } from "react";

export type BadgeTone = "muted" | "ok" | "warn" | "strong";

const tones: Record<BadgeTone, string> = {
	muted: "border-neutral-800 text-muted",
	ok: "border-emerald-400/30 text-emerald-400",
	warn: "border-amber-400/30 text-amber-400",
	strong: "border-neutral-600 text-neutral-100",
};

export function Badge({
	tone = "muted",
	className = "",
	children,
}: {
	tone?: BadgeTone;
	className?: string;
	children: ReactNode;
}) {
	return (
		<span
			className={`inline-block shrink-0 rounded-sm border px-1.5 py-px font-mono text-[10px] tracking-widest whitespace-nowrap uppercase ${tones[tone]} ${className}`}
		>
			{children}
		</span>
	);
}

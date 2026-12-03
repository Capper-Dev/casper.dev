import type { Tone } from "@/lib/write-up";

export const toneText: Record<Tone, string> = {
	ok: "text-emerald-400",
	alert: "text-red-400",
};

export const labelClass =
	"font-mono text-[11px] tracking-widest text-muted uppercase";

export const cardClass = "rounded-md border border-neutral-800";

export const linkClass =
	"text-muted transition-colors duration-200 hover:text-white focus-visible:text-white";

export const controlClass =
	"inline-flex items-center gap-1.5 rounded-sm border border-neutral-800 px-2.5 py-1.5 font-mono text-[11px] tracking-widest text-neutral-300 uppercase transition-colors duration-200 hover:border-neutral-600 hover:text-white focus-visible:border-neutral-400 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30";

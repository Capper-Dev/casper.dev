import type { Status } from "@/lib/soc";

const styles: Record<Status, string> = {
	verificeret: "border-emerald-400/30 text-emerald-400",
	"under undersøgelse": "border-amber-400/30 text-amber-400",
	planlagt: "border-neutral-800 text-neutral-500",
	"fundet og rettet": "border-neutral-600 text-neutral-100",
	accepteret: "border-neutral-800 text-neutral-500",
	"på pause": "border-neutral-800 text-neutral-600",
};

export function StatusBadge({
	status,
	className = "",
}: {
	status: Status;
	className?: string;
}) {
	return (
		<span
			className={`inline-block shrink-0 rounded-sm border px-1.5 py-px font-mono text-[10px] tracking-widest whitespace-nowrap uppercase ${styles[status]} ${className}`}
		>
			{status}
		</span>
	);
}

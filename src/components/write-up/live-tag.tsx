import { writeUp } from "@/lib/write-up";

export function LiveTag({ stale = false }: { stale?: boolean }) {
	return (
		<span className="text-muted inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase">
			<span
				aria-hidden="true"
				className={`size-1.5 rounded-full ${stale ? "bg-neutral-600" : "bg-emerald-400"}`}
			/>
			{writeUp.liveTag}
		</span>
	);
}

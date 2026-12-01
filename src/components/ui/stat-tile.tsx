import { cardClass } from "./styles";

export function StatTile({
	value,
	label,
	details = [],
	valueClass = "text-neutral-100",
	size = "lg",
	className = "",
}: {
	value: string;
	label: string;
	details?: string[];
	valueClass?: string;
	size?: "md" | "lg";
	className?: string;
}) {
	return (
		<div className={`flex flex-col ${cardClass} p-4 ${className}`}>
			<dt className="text-muted order-2 mt-2 text-xs">
				{label}
				{details.map((detail) => (
					<span key={detail} className="mt-0.5 block font-mono text-[10px]">
						{detail}
					</span>
				))}
			</dt>
			<dd
				className={`order-1 font-mono font-semibold tabular-nums ${
					size === "lg" ? "text-3xl" : "text-2xl"
				} ${valueClass}`}
			>
				{value}
			</dd>
		</div>
	);
}

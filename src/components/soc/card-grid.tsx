import { cardClass } from "@/components/ui/styles";
import type { Status } from "@/lib/soc";
import { RichText } from "./rich-text";
import { StatusBadge } from "./status-badge";

export function CardGrid({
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
					<p className="text-muted mt-2 text-sm">
						<RichText text={item.body} />
					</p>
				</li>
			))}
		</ul>
	);
}

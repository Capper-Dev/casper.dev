import { Check } from "lucide-react";
import { cardClass } from "@/components/ui/styles";
import type { Status } from "@/lib/write-up";
import { RichText } from "./rich-text";
import { StatusBadge } from "./status-badge";

export function CardGrid({
	items,
}: {
	items: { title: string; body: string; status?: Status; note?: string }[];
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
					{item.note && (
						<p className="mt-3 flex gap-2 text-xs text-neutral-300">
							<Check
								aria-hidden="true"
								className="mt-0.5 size-3.5 shrink-0 text-emerald-400"
								strokeWidth={2.5}
							/>
							<span>
								<RichText text={item.note} />
							</span>
						</p>
					)}
				</li>
			))}
		</ul>
	);
}

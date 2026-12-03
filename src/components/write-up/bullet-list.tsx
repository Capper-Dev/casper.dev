import type { Status } from "@/lib/write-up";
import { RichText } from "./rich-text";
import { StatusBadge } from "./status-badge";

export function BulletList({
	items,
}: {
	items: { title: string; status?: Status }[];
}) {
	return (
		<ul className="text-muted space-y-2.5 text-sm">
			{items.map((item) => (
				<li key={item.title} className="flex items-start justify-between gap-4">
					<span className="flex gap-3">
						<span
							aria-hidden="true"
							className="mt-2.5 size-1 shrink-0 rounded-full bg-neutral-700"
						/>
						<span>
							<RichText text={item.title} />
						</span>
					</span>
					{item.status && (
						<StatusBadge status={item.status} className="mt-0.5" />
					)}
				</li>
			))}
		</ul>
	);
}

import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { Status } from "@/lib/write-up";

const tones: Record<Status, BadgeTone> = {
	verificeret: "ok",
	"under undersøgelse": "warn",
	planlagt: "muted",
	"fundet og rettet": "strong",
	accepteret: "muted",
	"på pause": "muted",
};

export function StatusBadge({
	status,
	className,
}: {
	status: Status;
	className?: string;
}) {
	return (
		<Badge tone={tones[status]} className={className}>
			{status}
		</Badge>
	);
}

import { Info } from "lucide-react";
import { lookup } from "@/lib/soc-glossary";
import { Tip } from "./tip";

export function Term({ id, children }: { id: string; children?: string }) {
	const entry = lookup(id);
	return (
		<Tip
			title={entry.term}
			body={entry.body}
			className="inline cursor-help text-inherit underline decoration-neutral-600 decoration-dotted underline-offset-4 transition-colors duration-200 hover:decoration-neutral-300 focus-visible:decoration-neutral-300 focus-visible:outline-none"
		>
			{children ?? entry.term}
		</Tip>
	);
}

export function Hint({ title, body }: { title: string; body: string }) {
	return (
		<Tip
			title={title}
			body={body}
			label={`Hvad betyder ${title}?`}
			className="text-muted inline-flex size-5 shrink-0 cursor-help items-center justify-center rounded-sm transition-colors duration-200 hover:text-neutral-200 focus-visible:text-neutral-200 focus-visible:outline focus-visible:outline-neutral-500"
		>
			<Info aria-hidden="true" className="size-3.5" />
		</Tip>
	);
}

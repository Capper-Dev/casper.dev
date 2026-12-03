import { parseRich } from "@/lib/rich-text";
import { Term } from "./term";

function Code({ value }: { value: string }) {
	return (
		<code className="rounded-sm border border-neutral-800 px-1 py-px font-mono text-[0.85em] [overflow-wrap:break-word] text-neutral-300">
			{value
				.split(/(?<=[\\/])/)
				.flatMap((chunk, i) =>
					i === 0 ? [chunk] : [<wbr key={chunk} />, chunk],
				)}
		</code>
	);
}

export function RichText({ text }: { text: string }) {
	let offset = 0;
	return parseRich(text).map((part) => {
		const key = offset;
		offset += 1;
		if (part.kind === "code") return <Code key={key} value={part.value} />;
		if (part.kind === "term") {
			return (
				<Term key={key} id={part.id}>
					{part.label}
				</Term>
			);
		}
		return <span key={key}>{part.value}</span>;
	});
}

export function Paragraphs({ items }: { items: string[] }) {
	return (
		<div className="space-y-4 text-neutral-400">
			{items.map((p) => (
				<p key={p}>
					<RichText text={p} />
				</p>
			))}
		</div>
	);
}

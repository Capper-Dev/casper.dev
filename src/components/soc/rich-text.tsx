export function RichText({ text }: { text: string }) {
	let offset = 0;
	return text.split("`").map((part, i) => {
		const key = offset;
		offset += part.length + 1;
		return i % 2 === 1 ? (
			<code
				key={key}
				className="rounded-sm border border-neutral-800 px-1 py-px font-mono text-[0.85em] [overflow-wrap:anywhere] text-neutral-300"
			>
				{part}
			</code>
		) : (
			<span key={key}>{part}</span>
		);
	});
}

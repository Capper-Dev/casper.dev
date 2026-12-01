import { lookup } from "./soc-glossary";

const RICH_TOKEN = /(`[^`]+`|\[\[[^\]]+\]\])/;

type RichPart =
	| { kind: "text"; value: string }
	| { kind: "code"; value: string }
	| { kind: "term"; id: string; label?: string };

export function parseRich(text: string): RichPart[] {
	return text
		.split(RICH_TOKEN)
		.filter(Boolean)
		.map((part): RichPart => {
			if (part.length > 1 && part.startsWith("`") && part.endsWith("`")) {
				return { kind: "code", value: part.slice(1, -1) };
			}
			if (part.startsWith("[[") && part.endsWith("]]")) {
				const [id = "", label] = part.slice(2, -2).split("|");
				return { kind: "term", id, label };
			}
			return { kind: "text", value: part };
		});
}

export function plainText(text: string): string {
	return parseRich(text)
		.map((part) =>
			part.kind === "term" ? (part.label ?? lookup(part.id).term) : part.value,
		)
		.join("");
}

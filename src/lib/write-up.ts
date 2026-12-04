export type Tone = "ok" | "alert";

export type Status =
	| "verificeret"
	| "under undersøgelse"
	| "planlagt"
	| "fundet og rettet"
	| "accepteret"
	| "på pause";

export type Step = {
	title: string;
	paragraphs: string[];
};

export type Annotation = {
	id: string;
	title: string;
	body: string;
	marker: [number, number];
	box: [number, number, number, number];
};

export type Explain = {
	what: string;
	why: string;
	how: string;
};

export type SectionMeta = {
	title: string;
	explain?: Explain;
};

export const writeUp = {
	liveTag: "live",
};

export type Fix = {
	problem: string;
	found: string;
	fix: string;
};

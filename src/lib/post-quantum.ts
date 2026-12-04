import type { Fix, SectionMeta, Status } from "./write-up";

type Category = {
	label: string;
	score: number;
	max: number;
	details: string[];
	status?: Status;
};

export const postQuantum = {
	title: "post-quantum",
	eyebrow: "tls · casper.dev",
	summary:
		"Post-quantum-test af casper.dev: hybrid post-quantum nøgleudveksling, TLS 1.3 som minimum og en score, der gik fra 68 til 78/100.",
	lede: "Kvantecomputere kan på sigt bryde den kryptografi, der beskytter trafik på nettet i dag. Jeg har testet, hvor klar casper.dev er, og strammet op, hvor jeg kunne.",
	stack: ["TLS 1.3", "X25519MLKEM768", "Cloudflare", "HSTS"],
};

export const score = {
	label: "ismywebsitepostquantum",
	date: "2026-12-04",
	dateLabel: "4. december 2026",
	max: 100,
	before: { score: 68, grade: "B" },
	after: { score: 78, grade: "B+" },
	change: "efter TLS 1.3 som minimum",
	link: {
		href: "https://ismywebsitepostquantum.vercel.app/casper.dev",
		label: "se testen",
	},
};

export const categories: Category[] = [
	{
		label: "trafikkryptering",
		score: 60,
		max: 60,
		details: [
			"[[x25519mlkem768|X25519MLKEM768]]",
			"TLS 1.3",
			"AES-256-GCM",
			"[[forward-secrecy|forward secrecy]]",
			"RSA key exchange afvist",
		],
	},
	{
		label: "certifikater",
		score: 18,
		max: 40,
		details: ["klassisk ECDSA P-256", "Cloudflare Universal SSL"],
		status: "accepteret",
	},
];

export const sections = {
	result: {
		title: "resultat",
		explain: {
			what: "Hvor godt casper.dev er beskyttet mod fremtidige kvantecomputere, målt med ismywebsitepostquantum.",
			why: "Trafik, der bliver optaget i dag, kan blive dekrypteret senere, hvis kvantecomputere bliver gode nok ([[harvest-now|harvest now, decrypt later]]).",
			how: "TLS 1.3 som minimum og hybrid post-quantum nøgleudveksling (`X25519MLKEM768`) i Cloudflare, som står foran sitet.",
		},
	},
	certificate: { title: "certifikatet" },
	hsts: { title: "hsts" },
	fixed: { title: "fundet og rettet" },
} satisfies Record<string, SectionMeta>;

export type SectionId = keyof typeof sections;

export const certificate = {
	title: "klassisk certifikat",
	status: "accepteret" as Status,
	body: "Certifikatet beviser kun, at forbindelsen går til det rigtige site, mens den står på. Det beskytter ikke optaget trafik, for det gør nøgleudvekslingen, og den er allerede post-quantum. En angriber skulle bryde certifikatets nøgle i realtid under et aktivt angreb, og certifikatet udskiftes hver 90. dag. Post-quantum-certifikater findes endnu ikke i den offentlige WebPKI (Merkle Tree Certificates forventes i browsere omkring 2027), og på Cloudflares gratis plan får jeg et ECDSA P-256-certifikat uden mulighed for at vælge kurve eller uploade mit eget.",
};

export const hsts =
	"[[hsts|HSTS]] sættes centralt i Cloudflare for alle svar og alle subdomæner (12 måneder, `includeSubDomains`). Hele `.dev`-topdomænet er desuden HSTS-preloadet i browserne.";

export const fixes: Fix[] = [
	{
		problem: "TLS 1.0 var tilladt, og HSTS blev kun sat på svar fra Vercel",
		found: "Post-quantum-testen fra ismywebsitepostquantum (68/100).",
		fix: "Minimum hævet til TLS 1.3. HSTS flyttet til Cloudflare, så det dækker alle svar og subdomæner.",
	},
];

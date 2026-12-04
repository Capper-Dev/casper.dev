import type { Metadata } from "next";
import {
	CertificateRisk,
	HstsNote,
} from "@/components/post-quantum/certificate-risk";
import { PqIntro } from "@/components/post-quantum/pq-intro";
import { ScoreBreakdown } from "@/components/post-quantum/score-breakdown";
import { FixTimeline } from "@/components/write-up/fix-timeline";
import { Section } from "@/components/write-up/section";
import {
	fixes,
	postQuantum,
	type SectionId,
	sections,
} from "@/lib/post-quantum";

const title = `${postQuantum.title} – tls på casper.dev`;

export const metadata: Metadata = {
	title: postQuantum.title,
	description: postQuantum.summary,
	alternates: { canonical: "/post-quantum" },
	openGraph: {
		type: "article",
		url: "/post-quantum",
		locale: "da_DK",
		title,
		description: postQuantum.summary,
	},
	twitter: {
		card: "summary_large_image",
		title,
		description: postQuantum.summary,
	},
};

const sectionIds = Object.keys(sections);

function sectionProps(id: SectionId) {
	const section = sections[id];
	return {
		id,
		title: section.title,
		explain: "explain" in section ? section.explain : undefined,
		index: sectionIds.indexOf(id) + 1,
	};
}

export default function PostQuantumPage() {
	return (
		<main lang="da" className="px-6 pt-4 pb-24 lg:pt-16">
			<div className="mx-auto w-full max-w-2xl lg:max-w-[64rem]">
				<PqIntro />

				<div className="max-w-[46rem]">
					<Section {...sectionProps("result")}>
						<ScoreBreakdown />
					</Section>

					<Section {...sectionProps("certificate")}>
						<CertificateRisk />
					</Section>

					<Section {...sectionProps("hsts")}>
						<HstsNote />
					</Section>

					<Section {...sectionProps("fixed")}>
						<FixTimeline fixes={fixes} />
					</Section>
				</div>
			</div>
		</main>
	);
}

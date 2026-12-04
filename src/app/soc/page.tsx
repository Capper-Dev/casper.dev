import type { Metadata } from "next";
import { AiTriage } from "@/components/soc/ai-triage";
import { Architecture } from "@/components/soc/architecture";
import { DetectionsTable } from "@/components/soc/detections-table";
import { LiveStats } from "@/components/soc/live-stats";
import { Pipeline } from "@/components/soc/pipeline";
import { PipelineDetails } from "@/components/soc/pipeline-details";
import { SocIntro } from "@/components/soc/soc-intro";
import { TuningCase } from "@/components/soc/tuning-case";
import { VulnCase } from "@/components/soc/vuln-case";
import { VulnTimeline } from "@/components/soc/vuln-timeline";
import { VulnerabilityOverview } from "@/components/soc/vulnerability-overview";
import { labelClass } from "@/components/ui/styles";
import { BulletList } from "@/components/write-up/bullet-list";
import { CardGrid } from "@/components/write-up/card-grid";
import { FixTimeline } from "@/components/write-up/fix-timeline";
import { Section } from "@/components/write-up/section";
import { SectionNav } from "@/components/write-up/section-nav";
import {
	fixes,
	limitations,
	ops,
	roadmap,
	type SectionId,
	sections,
	security,
	soc,
} from "@/lib/soc";
import { readHistory } from "@/lib/soc-history";
import { liveView } from "@/lib/soc-live";
import { readStats } from "@/lib/soc-stats";

export const revalidate = 300;

const title = `${soc.title} – mit eget SOC`;

export const metadata: Metadata = {
	title: soc.title,
	description: soc.summary,
	alternates: { canonical: "/soc" },
	openGraph: {
		type: "article",
		url: "/soc",
		locale: "da_DK",
		title,
		description: soc.summary,
	},
	twitter: {
		card: "summary_large_image",
		title,
		description: soc.summary,
	},
};

const sectionIds = Object.keys(sections);

const navItems = Object.entries(sections).map(([id, s]) => ({
	id,
	title: s.title,
}));

function sectionProps(id: Exclude<SectionId, "overview">) {
	const { title, explain } = sections[id];
	return { id, title, explain, index: sectionIds.indexOf(id) };
}

export default async function SocPage() {
	const [live, history] = await Promise.all([readStats(), readHistory()]);
	const view = liveView(live, history);

	return (
		<main lang="da" className="px-6 pt-4 pb-24 lg:pt-16">
			<div
				data-layout=""
				className="mx-auto w-full max-w-2xl lg:grid lg:max-w-[64rem] lg:grid-cols-[11rem_minmax(0,46rem)] lg:justify-between lg:gap-12"
			>
				<SectionNav items={navItems} />

				<div className="min-w-0">
					<SocIntro view={view} />

					<Section {...sectionProps("architecture")}>
						<Architecture />
					</Section>

					<Section {...sectionProps("security")}>
						<CardGrid items={security} />
						<h3 className={`${labelClass} mt-8 mb-3`}>drift</h3>
						<BulletList items={ops.map((item) => ({ title: item }))} />
					</Section>

					<Section {...sectionProps("live")}>
						<LiveStats view={view} />
					</Section>

					<Section {...sectionProps("numbers")}>
						<VulnTimeline />
						<VulnerabilityOverview view={view} />
						<VulnCase />
					</Section>

					<Section {...sectionProps("detections")}>
						<DetectionsTable />
					</Section>

					<Section {...sectionProps("tuning")}>
						<TuningCase />
					</Section>

					<Section {...sectionProps("pipeline")}>
						<Pipeline />
						<PipelineDetails view={view} />
					</Section>

					<Section {...sectionProps("ai")}>
						<AiTriage />
					</Section>

					<Section {...sectionProps("fixed")}>
						<FixTimeline fixes={fixes} />
					</Section>

					<Section {...sectionProps("limitations")}>
						<CardGrid items={limitations} />
					</Section>

					<Section {...sectionProps("roadmap")}>
						<BulletList items={roadmap} />
					</Section>
				</div>
			</div>
		</main>
	);
}

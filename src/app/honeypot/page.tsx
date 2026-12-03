import type { Metadata } from "next";
import { AttackLab } from "@/components/honeypot/attack-lab";
import { HoneypotArchitecture } from "@/components/honeypot/honeypot-architecture";
import { HoneypotIntro } from "@/components/honeypot/honeypot-intro";
import { HoneypotLive } from "@/components/honeypot/honeypot-live";
import { MiraiCase } from "@/components/honeypot/mirai-case";
import { RootcheckCase } from "@/components/honeypot/rootcheck-case";
import { SocRules } from "@/components/honeypot/soc-rules";
import { BulletList } from "@/components/write-up/bullet-list";
import { CardGrid } from "@/components/write-up/card-grid";
import { Section } from "@/components/write-up/section";
import { SectionNav } from "@/components/write-up/section-nav";
import {
	honeypot,
	isolation,
	limitations,
	roadmap,
	type SectionId,
	sections,
} from "@/lib/honeypot";
import { readHoneypotStats } from "@/lib/honeypot-store";

export const revalidate = 300;

const title = `${honeypot.title} – angreb, live`;

export const metadata: Metadata = {
	title: honeypot.title,
	description: honeypot.summary,
	alternates: { canonical: "/honeypot" },
	openGraph: {
		type: "article",
		url: "/honeypot",
		locale: "da_DK",
		title,
		description: honeypot.summary,
	},
	twitter: {
		card: "summary_large_image",
		title,
		description: honeypot.summary,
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

export default async function HoneypotPage() {
	const data = await readHoneypotStats();

	return (
		<main lang="da" className="px-6 pt-4 pb-24 lg:pt-16">
			<div className="mx-auto w-full max-w-2xl lg:max-w-[64rem]">
				<HoneypotIntro data={data} />

				<div
					data-layout=""
					className="lg:grid lg:grid-cols-[minmax(0,46rem)_11rem] lg:justify-between lg:gap-12 lg:[&>aside]:pt-24"
				>
					<SectionNav items={navItems} />

					<div className="min-w-0 lg:order-first">
						<Section {...sectionProps("architecture")}>
							<HoneypotArchitecture />
						</Section>

						<Section {...sectionProps("isolation")}>
							<CardGrid items={isolation} />
						</Section>

						<Section {...sectionProps("live")}>
							<HoneypotLive data={data} />
						</Section>

						<Section {...sectionProps("lab")}>
							<AttackLab />
						</Section>

						<Section {...sectionProps("soc")}>
							<SocRules />
						</Section>

						<Section {...sectionProps("mirai")}>
							<MiraiCase />
						</Section>

						<Section {...sectionProps("rootcheck")}>
							<RootcheckCase />
						</Section>

						<Section {...sectionProps("limitations")}>
							<CardGrid items={limitations} />
						</Section>

						<Section {...sectionProps("roadmap")}>
							<BulletList items={roadmap} />
						</Section>
					</div>
				</div>
			</div>
		</main>
	);
}

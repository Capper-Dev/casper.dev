import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { linkClass } from "@/components/ui/styles";
import { AnnotatedDiagram } from "@/components/write-up/annotated-diagram";
import { architecture } from "@/lib/soc";

const serviceX = [34, 152, 270];
const endpointX = [18, 214];
const draw = "motion-safe:group-data-inview:animate-draw";

export function Architecture() {
	const { server, honeypot } = architecture;

	return (
		<>
			<AnnotatedDiagram
				name="arch"
				title={architecture.title}
				description={architecture.description}
				caption={architecture.caption}
				width={architecture.width}
				height={architecture.height}
				annotations={architecture.annotations}
			>
				<defs>
					<marker
						id="arch-arrow"
						viewBox="0 0 8 8"
						refX="7"
						refY="4"
						markerWidth="6"
						markerHeight="6"
						orient="auto-start-reverse"
					>
						<path d="M0 0 8 4 0 8z" className="fill-neutral-500" />
					</marker>
					<marker
						id="arch-arrow-open"
						viewBox="0 0 8 8"
						refX="7"
						refY="4"
						markerWidth="6"
						markerHeight="6"
						orient="auto-start-reverse"
					>
						<path d="M0 0 8 4 0 8z" className="fill-neutral-300" />
					</marker>
				</defs>

				<rect
					x="140"
					y="4"
					width="120"
					height="40"
					rx="4"
					className="fill-none stroke-neutral-800"
				/>
				<text
					x="200"
					y="28"
					textAnchor="middle"
					className="fill-neutral-400 text-[13px]"
				>
					{architecture.internet}
				</text>
				<line
					x1="200"
					y1="44"
					x2="200"
					y2="96"
					strokeDasharray="3 4"
					className="stroke-red-400/60"
				/>
				<text x="216" y="64" className="fill-red-400 text-[11px]">
					{architecture.exposure}
				</text>
				<text x="216" y="80" className="fill-neutral-500 text-[11px]">
					{architecture.publicPort}
				</text>

				<rect
					x="8"
					y="96"
					width="384"
					height="456"
					rx="8"
					strokeDasharray="6 4"
					className="fill-none stroke-neutral-700"
				/>
				<circle cx="200" cy="96" r="11" className="fill-canvas" />
				<g strokeWidth="2" strokeLinecap="round" className="stroke-red-400">
					<line x1="194" y1="90" x2="206" y2="102" />
					<line x1="206" y1="90" x2="194" y2="102" />
				</g>
				<text x="16" y="118" className="fill-neutral-200 text-[12px]">
					{architecture.network}
				</text>
				<text
					x="372"
					y="118"
					textAnchor="end"
					className="fill-neutral-500 text-[11px]"
				>
					{architecture.networkNote}
				</text>

				<rect
					x="18"
					y="134"
					width="364"
					height="150"
					rx="6"
					className="fill-surface stroke-neutral-800"
				/>
				<text
					x="34"
					y="158"
					className="fill-neutral-100 text-[13px] font-semibold"
				>
					{server.name}
				</text>
				<text
					x="364"
					y="158"
					textAnchor="end"
					className="fill-neutral-500 text-[11px]"
				>
					{server.platform}
				</text>
				{server.services.map((name, i) => (
					<g key={name}>
						<rect
							x={serviceX[i]}
							y="212"
							width="96"
							height="56"
							rx="4"
							className="fill-canvas stroke-neutral-700"
						/>
						<text
							x={serviceX[i] + 48}
							y="235"
							textAnchor="middle"
							className="fill-neutral-500 text-[11px]"
						>
							wazuh
						</text>
						<text
							x={serviceX[i] + 48}
							y="254"
							textAnchor="middle"
							className="fill-neutral-200 text-[13px]"
						>
							{name}
						</text>
					</g>
				))}
				<g markerEnd="url(#arch-arrow)" className="stroke-neutral-500">
					<line x1="130" y1="240" x2="150" y2="240" />
					<line x1="248" y1="240" x2="268" y2="240" />
				</g>
				{server.notes.map((note, i) => (
					<text
						key={note}
						x="34"
						y={182 + i * 16}
						className="fill-neutral-500 text-[11px]"
					>
						{note}
					</text>
				))}

				<g
					fill="none"
					markerEnd="url(#arch-arrow)"
					className="stroke-neutral-500"
				>
					<path
						d="M82 368V270"
						pathLength={1}
						strokeDasharray="1"
						className={draw}
					/>
					<path
						d="M298 368V330H98V270"
						pathLength={1}
						strokeDasharray="1"
						className={draw}
					/>
				</g>
				<text
					x="198"
					y="322"
					textAnchor="middle"
					className="fill-neutral-400 text-[11px]"
				>
					{architecture.flow}
				</text>

				<path
					d="M260 24H396V502H386"
					fill="none"
					pathLength={1}
					strokeDasharray="1"
					markerEnd="url(#arch-arrow-open)"
					className={`stroke-neutral-300 ${draw}`}
				/>
				<text x="300" y="38" className="fill-neutral-300 text-[11px]">
					{honeypot.port}
				</text>
				<text x="300" y="51" className="fill-neutral-500 text-[11px]">
					{honeypot.portNote}
				</text>

				<path
					d="M200 470V330"
					fill="none"
					pathLength={1}
					strokeDasharray="1"
					className={`stroke-neutral-500 ${draw}`}
				/>
				<text x="208" y="456" className="fill-neutral-400 text-[11px]">
					{honeypot.events}
				</text>
				<rect
					x="18"
					y="470"
					width="364"
					height="64"
					rx="6"
					strokeDasharray="5 4"
					className="fill-canvas stroke-neutral-500"
				/>
				<circle cx="36" cy="491" r="3" className="fill-neutral-300" />
				<text x="48" y="495" className="fill-neutral-100 text-[13px]">
					{honeypot.name}
				</text>
				<text
					x="364"
					y="495"
					textAnchor="end"
					className="fill-neutral-400 text-[11px]"
				>
					{honeypot.link}
				</text>
				<text
					x="200"
					y="518"
					textAnchor="middle"
					className="fill-neutral-400 text-[11px]"
				>
					{honeypot.note}
				</text>

				{architecture.endpoints.map((e, i) => (
					<g key={e.name}>
						<rect
							x={endpointX[i]}
							y="368"
							width="168"
							height="64"
							rx="6"
							className="fill-canvas stroke-neutral-800"
						/>
						<circle
							cx={endpointX[i] + 18}
							cy="389"
							r="3"
							className="fill-emerald-400"
						/>
						<text
							x={endpointX[i] + 30}
							y="393"
							className="fill-neutral-100 text-[13px]"
						>
							{e.name}
						</text>
						<text
							x={endpointX[i] + 150}
							y="393"
							textAnchor="end"
							className="fill-neutral-500 text-[11px]"
						>
							{e.os}
						</text>
						<text
							x={endpointX[i] + 84}
							y="416"
							textAnchor="middle"
							className="fill-neutral-400 text-[11px]"
						>
							{e.agent}
						</text>
					</g>
				))}
			</AnnotatedDiagram>
			<p className="text-muted mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
				{architecture.honeypotLink.text}
				<Link
					href={architecture.honeypotLink.href}
					className={`inline-flex items-center gap-1.5 ${linkClass}`}
				>
					{architecture.honeypotLink.label}
					<ArrowRight aria-hidden="true" className="size-3.5" strokeWidth={2} />
				</Link>
			</p>
		</>
	);
}

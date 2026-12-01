import { architecture } from "@/lib/soc";

const serviceX = [34, 152, 270];
const endpointX = [18, 214];

export function Architecture() {
	const { server } = architecture;

	return (
		<figure>
			<svg
				viewBox="0 0 400 456"
				role="img"
				aria-labelledby="arch-title arch-desc"
				className="mx-auto w-full max-w-[520px] font-mono"
			>
				<title id="arch-title">{architecture.title}</title>
				<desc id="arch-desc">{architecture.description}</desc>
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
					x="2"
					y="96"
					width="396"
					height="356"
					rx="8"
					strokeDasharray="6 4"
					className="fill-none stroke-neutral-700"
				/>
				<circle cx="200" cy="96" r="11" className="fill-[#0a0a0a]" />
				<g strokeWidth="2" strokeLinecap="round" className="stroke-red-400">
					<line x1="194" y1="90" x2="206" y2="102" />
					<line x1="206" y1="90" x2="194" y2="102" />
				</g>
				<text x="16" y="118" className="fill-neutral-200 text-[12px]">
					{architecture.network}
				</text>
				<text
					x="384"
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
					className="fill-neutral-900/40 stroke-neutral-800"
				/>
				<text
					x="34"
					y="158"
					className="fill-neutral-100 text-[13px] font-semibold"
				>
					{server.name}
				</text>
				<text
					x="366"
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
							className="fill-[#0a0a0a] stroke-neutral-700"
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
					<path d="M82 368V270" />
					<path d="M298 368V330H98V270" />
				</g>
				<text
					x="198"
					y="322"
					textAnchor="middle"
					className="fill-neutral-400 text-[11px]"
				>
					{architecture.flow}
				</text>

				{architecture.endpoints.map((e, i) => (
					<g key={e.name}>
						<rect
							x={endpointX[i]}
							y="368"
							width="168"
							height="64"
							rx="6"
							className="fill-[#0a0a0a] stroke-neutral-800"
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
							x={endpointX[i] + 154}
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
			</svg>
			<figcaption className="mt-4 text-sm text-neutral-500">
				{architecture.caption}
			</figcaption>
		</figure>
	);
}

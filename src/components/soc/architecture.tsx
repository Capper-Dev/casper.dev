const services = [
	{ x: 34, name: "manager" },
	{ x: 152, name: "indexer" },
	{ x: 270, name: "dashboard" },
];

const endpoints = [
	{ x: 18, name: "desktop" },
	{ x: 214, name: "laptop" },
];

export function Architecture() {
	return (
		<figure>
			<svg
				viewBox="0 0 400 456"
				role="img"
				aria-labelledby="arch-title arch-desc"
				className="mx-auto w-full max-w-[520px] font-mono"
			>
				<title id="arch-title">home-soc arkitektur</title>
				<desc id="arch-desc">
					Et privat Tailscale-netværk indeholder serveren soc-01, der kører
					Wazuh manager, indexer og dashboard og selv har en Wazuh-agent.
					Indexeren kan kun nås fra serveren selv. Netværket indeholder også to
					Windows-endpoints, desktop og laptop, der hver kører Wazuh-agent og
					Sysmon. Begge endpoints sender events til manageren over Tailscale, og
					laptoppen tilgår dashboardet som admin. En forbindelse fra internettet
					til serveren er blokeret: ingen SOC-porte er exposed. Den eneste
					offentlige port er Tailscales WireGuard-port.
				</desc>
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
					internet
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
					ingen exposed SOC-porte
				</text>
				<text x="216" y="80" className="fill-neutral-500 text-[11px]">
					kun wireguard · 41641/udp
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
					tailscale-netværk
				</text>
				<text
					x="384"
					y="118"
					textAnchor="end"
					className="fill-neutral-500 text-[11px]"
				>
					wireguard · privat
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
					soc-01
				</text>
				<text
					x="366"
					y="158"
					textAnchor="end"
					className="fill-neutral-500 text-[11px]"
				>
					ubuntu 24.04 · docker
				</text>
				{services.map((s) => (
					<g key={s.name}>
						<rect
							x={s.x}
							y="176"
							width="96"
							height="56"
							rx="4"
							className="fill-[#0a0a0a] stroke-neutral-700"
						/>
						<text
							x={s.x + 48}
							y="199"
							textAnchor="middle"
							className="fill-neutral-500 text-[11px]"
						>
							wazuh
						</text>
						<text
							x={s.x + 48}
							y="218"
							textAnchor="middle"
							className="fill-neutral-200 text-[13px]"
						>
							{s.name}
						</text>
					</g>
				))}
				<g markerEnd="url(#arch-arrow)" className="stroke-neutral-500">
					<line x1="130" y1="204" x2="150" y2="204" />
					<line x1="248" y1="204" x2="268" y2="204" />
				</g>
				<text
					x="200"
					y="254"
					textAnchor="middle"
					className="fill-neutral-500 text-[11px]"
				>
					indexer kun på localhost · egen wazuh-agent
				</text>
				<text
					x="200"
					y="272"
					textAnchor="middle"
					className="fill-neutral-500 text-[11px]"
				>
					ufw default deny · kun tailscale0
				</text>

				<g
					fill="none"
					markerEnd="url(#arch-arrow)"
					className="stroke-neutral-500"
				>
					<path d="M82 368V234" />
					<path d="M250 368V330H98V234" />
					<path d="M318 368V234" strokeDasharray="4 4" />
				</g>
				<text
					x="174"
					y="322"
					textAnchor="middle"
					className="fill-neutral-400 text-[11px]"
				>
					events · wireguard
				</text>
				<text x="326" y="334" className="fill-neutral-400 text-[11px]">
					admin
				</text>

				{endpoints.map((e) => (
					<g key={e.name}>
						<rect
							x={e.x}
							y="368"
							width="168"
							height="64"
							rx="6"
							className="fill-[#0a0a0a] stroke-neutral-800"
						/>
						<circle cx={e.x + 18} cy="389" r="3" className="fill-emerald-400" />
						<text x={e.x + 30} y="393" className="fill-neutral-100 text-[13px]">
							{e.name}
						</text>
						<text
							x={e.x + 154}
							y="393"
							textAnchor="end"
							className="fill-neutral-500 text-[11px]"
						>
							windows
						</text>
						<text
							x={e.x + 84}
							y="416"
							textAnchor="middle"
							className="fill-neutral-400 text-[11px]"
						>
							wazuh-agent + sysmon
						</text>
					</g>
				))}
			</svg>
			<figcaption className="mt-4 text-sm text-neutral-500">
				Alt kører inde i tailnettet. Endpoints sender events til manageren, og
				dashboardet tilgås kun via Tailscale.
			</figcaption>
		</figure>
	);
}

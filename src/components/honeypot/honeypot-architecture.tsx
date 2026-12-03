import { AnnotatedDiagram } from "@/components/write-up/annotated-diagram";
import { architecture as a } from "@/lib/honeypot";

const draw = "motion-safe:group-data-inview:animate-draw";

function Box({
	x,
	y,
	w,
	h,
	name,
	lines,
	className = "fill-canvas stroke-neutral-700",
	align = "start",
}: {
	x: number;
	y: number;
	w: number;
	h: number;
	name: string;
	lines: string[];
	className?: string;
	align?: "start" | "middle";
}) {
	const tx = align === "middle" ? x + w / 2 : x + 16;
	return (
		<g>
			<rect x={x} y={y} width={w} height={h} rx="5" className={className} />
			<text
				x={tx}
				y={y + 24}
				textAnchor={align}
				className="fill-neutral-100 text-[13px] font-semibold"
			>
				{name}
			</text>
			{lines.map((line, i) => (
				<text
					key={line}
					x={tx}
					y={y + 42 + i * 16}
					textAnchor={align}
					className="fill-neutral-500 text-[11px]"
				>
					{line}
				</text>
			))}
		</g>
	);
}

export function HoneypotArchitecture() {
	return (
		<AnnotatedDiagram
			name="hp-arch"
			title={a.title}
			description={a.description}
			caption={a.caption}
			width={a.width}
			height={a.height}
			annotations={a.annotations}
		>
			<defs>
				{[
					{ id: "hp-arrow", fill: "fill-neutral-500" },
					{ id: "hp-arrow-open", fill: "fill-neutral-200" },
					{ id: "hp-arrow-dim", fill: "fill-neutral-700" },
				].map((m) => (
					<marker
						key={m.id}
						id={m.id}
						viewBox="0 0 8 8"
						refX="7"
						refY="4"
						markerWidth="6"
						markerHeight="6"
						orient="auto-start-reverse"
					>
						<path d="M0 0 8 4 0 8z" className={m.fill} />
					</marker>
				))}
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
				{a.internet}
			</text>
			<path
				d="M200 44V129"
				pathLength={1}
				strokeDasharray="1"
				markerEnd="url(#hp-arrow-open)"
				className={`stroke-neutral-200 ${draw}`}
			/>
			<text x="212" y="70" className="fill-neutral-200 text-[11px]">
				{a.exposedPort}
			</text>
			<text x="212" y="86" className="fill-neutral-500 text-[11px]">
				{a.exposedNote}
			</text>

			<rect
				x="8"
				y="100"
				width="384"
				height="212"
				rx="8"
				className="fill-none stroke-neutral-700"
			/>
			<text x="20" y="120" className="fill-neutral-200 text-[12px]">
				{a.vps.name}
			</text>
			<text
				x="380"
				y="120"
				textAnchor="end"
				className="fill-neutral-500 text-[11px]"
			>
				{a.vps.note}
			</text>

			<Box
				x={24}
				y={132}
				w={256}
				h={72}
				name={a.cowrie.name}
				lines={a.cowrie.lines}
				className="fill-surface stroke-neutral-400"
			/>

			<path
				d="M280 168H372"
				strokeDasharray="3 5"
				markerEnd="url(#hp-arrow-dim)"
				className="fill-none stroke-neutral-700"
			/>
			<circle cx="326" cy="168" r="11" className="fill-canvas" />
			<g strokeWidth="2" strokeLinecap="round" className="stroke-red-400">
				<line x1="320" y1="162" x2="332" y2="174" />
				<line x1="332" y1="162" x2="320" y2="174" />
			</g>
			<text
				x="330"
				y="194"
				textAnchor="middle"
				className="fill-red-400 text-[11px]"
			>
				{a.noEgress.label}
			</text>
			<text
				x="330"
				y="208"
				textAnchor="middle"
				className="fill-neutral-500 text-[10px]"
			>
				{a.noEgress.note}
			</text>

			<path
				d="M120 204V237"
				pathLength={1}
				strokeDasharray="1"
				markerEnd="url(#hp-arrow)"
				className={`stroke-neutral-500 ${draw}`}
			/>
			<text x="130" y="225" className="fill-neutral-400 text-[11px]">
				{a.log}
			</text>

			<Box
				x={24}
				y={240}
				w={256}
				h={52}
				name={a.agent.name}
				lines={[a.agent.note]}
			/>
			<Box
				x={296}
				y={240}
				w={84}
				h={52}
				name={a.admin.name}
				lines={[a.admin.note]}
				align="middle"
			/>

			<rect
				x="8"
				y="352"
				width="384"
				height="196"
				rx="8"
				strokeDasharray="6 4"
				className="fill-none stroke-neutral-700"
			/>
			<text x="20" y="372" className="fill-neutral-200 text-[12px]">
				{a.tailnet.name}
			</text>
			<text
				x="380"
				y="372"
				textAnchor="end"
				className="fill-neutral-500 text-[11px]"
			>
				{a.tailnet.note}
			</text>

			<path
				d="M200 292V449"
				pathLength={1}
				strokeDasharray="1"
				markerEnd="url(#hp-arrow)"
				className={`stroke-neutral-500 ${draw}`}
			/>
			<text
				x="192"
				y="334"
				textAnchor="end"
				className="fill-neutral-400 text-[11px]"
			>
				{a.events}
			</text>

			<path
				d="M338 452V295"
				pathLength={1}
				strokeDasharray="1"
				markerEnd="url(#hp-arrow)"
				className={`stroke-neutral-500 ${draw}`}
			/>
			{a.adminLink.map((line, i) => (
				<text
					key={line}
					x="330"
					y={404 + i * 14}
					textAnchor="end"
					className="fill-neutral-400 text-[11px]"
				>
					{line}
				</text>
			))}

			<Box
				x={24}
				y={452}
				w={256}
				h={72}
				name={a.soc.name}
				lines={[a.soc.note]}
				className="fill-surface stroke-neutral-700"
			/>
			<Box
				x={296}
				y={452}
				w={84}
				h={72}
				name={a.pc.name}
				lines={[a.pc.note]}
				align="middle"
			/>
		</AnnotatedDiagram>
	);
}

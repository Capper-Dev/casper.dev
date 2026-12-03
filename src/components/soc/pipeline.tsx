import { AnnotatedDiagram } from "@/components/write-up/annotated-diagram";
import { pipeline } from "@/lib/soc";

const BOX_X = 16;
const BOX_W = 250;
const BOX_H = 56;
const STRIDE = 112;
const TOP = 24;
const ARROW_X = 56;
const RETURN_X = 320;
const RETURN_TOP = 44;
const RETURN_BOTTOM = 466;

export function Pipeline() {
	const y = (i: number) => TOP + i * STRIDE;
	const mid = (RETURN_TOP + RETURN_BOTTOM) / 2;

	return (
		<AnnotatedDiagram
			name="pipeline"
			title={pipeline.title}
			description={pipeline.description}
			caption={pipeline.caption}
			width={pipeline.width}
			height={pipeline.height}
			annotations={pipeline.annotations}
			align="center"
		>
			<defs>
				<marker
					id="pipeline-arrow"
					viewBox="0 0 8 8"
					refX="7"
					refY="4"
					markerWidth="6"
					markerHeight="6"
					orient="auto-start-reverse"
				>
					<path d="M0 0 8 4 0 8z" className="fill-neutral-400" />
				</marker>
				<marker
					id="pipeline-arrow-dim"
					viewBox="0 0 8 8"
					refX="7"
					refY="4"
					markerWidth="6"
					markerHeight="6"
					orient="auto-start-reverse"
				>
					<path d="M0 0 8 4 0 8z" className="fill-neutral-700" />
				</marker>
			</defs>

			{pipeline.steps.map((step, i) => (
				<g key={step.name}>
					<rect
						x={BOX_X}
						y={y(i)}
						width={BOX_W}
						height={BOX_H}
						rx="4"
						className={
							i === 0
								? "fill-surface-strong stroke-neutral-600"
								: "fill-canvas stroke-neutral-800"
						}
					/>
					<text
						x={BOX_X + 16}
						y={y(i) + 25}
						className="fill-neutral-100 text-[13px]"
					>
						{step.name}
					</text>
					<text
						x={BOX_X + 16}
						y={y(i) + 43}
						className="fill-neutral-500 text-[11px]"
					>
						{step.role}
					</text>
				</g>
			))}

			{pipeline.links.map((link, i) => {
				const from = y(i) + BOX_H;
				const to = y(i + 1) - 3;
				return (
					<g key={link}>
						<path
							d={`M${ARROW_X} ${from}V${to}`}
							pathLength={1}
							strokeDasharray="1"
							markerEnd="url(#pipeline-arrow)"
							className="motion-safe:group-data-inview:animate-draw stroke-neutral-400"
						/>
						<text
							x={ARROW_X + 14}
							y={(from + to) / 2 + 4}
							className="fill-neutral-400 text-[11px]"
						>
							{link}
						</text>
					</g>
				);
			})}

			<path
				d={`M${RETURN_X} ${RETURN_BOTTOM}V${RETURN_TOP}`}
				strokeDasharray="3 5"
				markerEnd="url(#pipeline-arrow-dim)"
				className="fill-none stroke-neutral-700"
			/>
			<circle cx={RETURN_X} cy={mid} r="11" className="fill-canvas" />
			<g strokeWidth="2" strokeLinecap="round" className="stroke-red-400">
				<line x1={RETURN_X - 6} y1={mid - 6} x2={RETURN_X + 6} y2={mid + 6} />
				<line x1={RETURN_X + 6} y1={mid - 6} x2={RETURN_X - 6} y2={mid + 6} />
			</g>
			<rect
				x={RETURN_X + 7}
				y={mid - 122}
				width="15"
				height="216"
				className="fill-canvas"
			/>
			<text
				x={RETURN_X + 18}
				y={mid + 90}
				transform={`rotate(-90 ${RETURN_X + 18} ${mid + 90})`}
				className="fill-red-400 text-[11px]"
			>
				{pipeline.noReturn}
			</text>
		</AnnotatedDiagram>
	);
}

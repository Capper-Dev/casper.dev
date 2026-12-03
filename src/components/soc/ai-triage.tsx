import { Check } from "lucide-react";
import { cardClass, labelClass } from "@/components/ui/styles";
import { AnnotatedDiagram } from "@/components/write-up/annotated-diagram";
import { RichText } from "@/components/write-up/rich-text";
import { Disclosure } from "@/components/write-up/section";
import { Stepper } from "@/components/write-up/stepper";
import { aiTriage } from "@/lib/soc";

const TOP = 24;
const STRIDE = 100;
const BOX_H = 52;
const FULL_X = 16;
const FULL_W = 352;
const LEFT_X = 16;
const RIGHT_X = 200;
const HALF_W = 168;
const BYPASS_X = 388;

const y = (row: number) => TOP + row * STRIDE;

function Box({
	x,
	row,
	width,
	name,
	role,
	strong = false,
}: {
	x: number;
	row: number;
	width: number;
	name: string;
	role: string;
	strong?: boolean;
}) {
	return (
		<g>
			<rect
				x={x}
				y={y(row)}
				width={width}
				height={BOX_H}
				rx="4"
				className={
					strong
						? "fill-surface-strong stroke-neutral-600"
						: "fill-canvas stroke-neutral-800"
				}
			/>
			<text x={x + 14} y={y(row) + 23} className="fill-neutral-100 text-[13px]">
				{name}
			</text>
			<text x={x + 14} y={y(row) + 40} className="fill-neutral-500 text-[11px]">
				{role}
			</text>
		</g>
	);
}

function Arrow({ x, row, label }: { x: number; row: number; label: string }) {
	const from = y(row) + BOX_H;
	const to = y(row + 1) - 3;
	return (
		<g>
			<path
				d={`M${x} ${from}V${to}`}
				pathLength={1}
				strokeDasharray="1"
				markerEnd="url(#ai-arrow)"
				className="motion-safe:group-data-inview:animate-draw stroke-neutral-400"
			/>
			<text
				x={x + 12}
				y={(from + to) / 2 + 4}
				className="fill-neutral-400 text-[11px]"
			>
				{label}
			</text>
		</g>
	);
}

function Diagram() {
	const { top, read, write, links } = aiTriage;
	const bypassTop = y(3) + BOX_H / 2;
	const bypassBottom = y(5) + BOX_H / 2;
	const mid = (bypassTop + bypassBottom) / 2;
	const leftCenter = LEFT_X + HALF_W / 2;
	const rightCenter = RIGHT_X + HALF_W / 2;

	return (
		<AnnotatedDiagram
			name="ai-triage"
			title={aiTriage.title}
			description={aiTriage.description}
			caption={aiTriage.caption}
			width={aiTriage.width}
			height={aiTriage.height}
			annotations={aiTriage.annotations}
		>
			<defs>
				{[
					{ id: "ai-arrow", fill: "fill-neutral-400" },
					{ id: "ai-arrow-dim", fill: "fill-neutral-700" },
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

			{top.map((step, i) => (
				<Box
					key={step.name}
					x={FULL_X}
					row={i}
					width={FULL_W}
					name={step.name}
					role={step.role}
					strong={i === 0}
				/>
			))}
			{links.top.map((label, i) => (
				<Arrow key={label} x={56} row={i} label={label} />
			))}

			<Arrow x={leftCenter} row={2} label={links.read} />
			<Arrow x={rightCenter} row={2} label={links.write} />

			{read.map((step, i) => (
				<Box
					key={step.name}
					x={LEFT_X}
					row={3 + i}
					width={HALF_W}
					name={step.name}
					role={step.role}
				/>
			))}
			<Arrow x={leftCenter} row={3} label={links.readOnly} />

			{write.map((step, i) => (
				<Box
					key={step.name}
					x={RIGHT_X}
					row={3 + i}
					width={HALF_W}
					name={step.name}
					role={step.role}
					strong={i === write.length - 1}
				/>
			))}
			<Arrow x={rightCenter} row={3} label={links.approve} />
			<Arrow x={rightCenter} row={4} label={links.deploy} />

			<path
				d={`M${RIGHT_X + HALF_W} ${bypassTop}H${BYPASS_X}V${bypassBottom}H${RIGHT_X + HALF_W + 3}`}
				strokeDasharray="3 5"
				markerEnd="url(#ai-arrow-dim)"
				className="fill-none stroke-neutral-700"
			/>
			<circle cx={BYPASS_X} cy={mid} r="11" className="fill-canvas" />
			<g strokeWidth="2" strokeLinecap="round" className="stroke-red-400">
				<line x1={BYPASS_X - 6} y1={mid - 6} x2={BYPASS_X + 6} y2={mid + 6} />
				<line x1={BYPASS_X + 6} y1={mid - 6} x2={BYPASS_X - 6} y2={mid + 6} />
			</g>
			<rect
				x={BYPASS_X + 7}
				y={mid - 78}
				width="15"
				height="152"
				className="fill-canvas"
			/>
			<text
				x={BYPASS_X + 18}
				y={mid + 70}
				transform={`rotate(-90 ${BYPASS_X + 18} ${mid + 70})`}
				className="fill-red-400 text-[11px]"
			>
				{aiTriage.noBypass}
			</text>
		</AnnotatedDiagram>
	);
}

export function AiTriage() {
	const { checks, practice, lesson } = aiTriage;
	return (
		<>
			<Diagram />
			<h3 className={`${labelClass} mt-10 mb-4`}>{checks.title}</h3>
			<ul className="space-y-2.5 text-sm text-neutral-400">
				{checks.items.map((item) => (
					<li key={item} className="flex gap-3">
						<Check
							aria-hidden="true"
							className="mt-1 size-3.5 shrink-0 text-emerald-400"
							strokeWidth={2.5}
						/>
						<span>
							<RichText text={item} />
						</span>
					</li>
				))}
			</ul>
			<div className="mt-10">
				<Disclosure title={practice.title}>
					<Stepper label={practice.title} steps={practice.steps} />
				</Disclosure>
			</div>
			<div className={`mt-3 ${cardClass} p-5`}>
				<h3 className={labelClass}>{lesson.title}</h3>
				<p className="mt-3 text-sm text-neutral-400">
					<RichText text={lesson.body} />
				</p>
			</div>
		</>
	);
}

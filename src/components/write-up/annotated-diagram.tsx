"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Annotation } from "@/lib/write-up";
import { RichText } from "./rich-text";

type Line = {
	id: string;
	x1: number;
	y1: number;
	gx: number;
	x2: number;
	y2: number;
};

const GUTTER = 12;
const RAIL_STEP = 7;
const HIGHLIGHT_PAD = 4;

const WIDE = "(min-width: 1024px)";

export function AnnotatedDiagram({
	name,
	title,
	description,
	caption,
	width,
	height,
	annotations,
	align = "start",
	children,
}: {
	name: string;
	title: string;
	description: string;
	caption: string;
	width: number;
	height: number;
	annotations: Annotation[];
	align?: "start" | "center";
	children: ReactNode;
}) {
	const rootRef = useRef<HTMLDivElement>(null);
	const svgRef = useRef<SVGSVGElement>(null);
	const itemRefs = useRef(new Map<string, HTMLLIElement>());
	const [active, setActive] = useState<string | null>(null);
	const [inView, setInView] = useState(false);
	const [lines, setLines] = useState<Line[]>([]);

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					setInView(true);
					io.disconnect();
				}
			},
			{ threshold: 0.25 },
		);
		io.observe(root);
		return () => io.disconnect();
	}, []);

	useEffect(() => {
		const root = rootRef.current;
		const svg = svgRef.current;
		if (!root || !svg) return;
		const mq = window.matchMedia(WIDE);
		const measure = () => {
			if (!mq.matches) {
				setLines([]);
				return;
			}
			const r = root.getBoundingClientRect();
			const s = svg.getBoundingClientRect();
			const sx = s.width / width;
			const sy = s.height / height;
			const next: Line[] = [];
			for (const [i, a] of annotations.entries()) {
				const item = itemRefs.current.get(a.id);
				if (!item) continue;
				const ir = item.getBoundingClientRect();
				next.push({
					id: a.id,
					x1: s.left - r.left + a.marker[0] * sx,
					y1: s.top - r.top + a.marker[1] * sy,
					gx:
						s.right -
						r.left +
						GUTTER +
						(annotations.length - 1 - i) * RAIL_STEP,
					x2: ir.left - r.left - 4,
					y2: ir.top - r.top + 22,
				});
			}
			setLines(next);
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(root);
		mq.addEventListener("change", measure);
		return () => {
			ro.disconnect();
			mq.removeEventListener("change", measure);
		};
	}, [annotations, width, height]);

	const activeAnnotation = annotations.find((a) => a.id === active);
	const highlight = activeAnnotation && {
		x: Math.max(1, activeAnnotation.box[0] - HIGHLIGHT_PAD),
		y: Math.max(1, activeAnnotation.box[1] - HIGHLIGHT_PAD),
		right: Math.min(
			width - 1,
			activeAnnotation.box[0] + activeAnnotation.box[2] + HIGHLIGHT_PAD,
		),
		bottom: Math.min(
			height - 1,
			activeAnnotation.box[1] + activeAnnotation.box[3] + HIGHLIGHT_PAD,
		),
	};
	const hitOrder = [...annotations].sort(
		(a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3],
	);
	const anchor = (id: string) => `${name}-${id}`;

	return (
		<figure aria-labelledby={`${name}-caption`}>
			<div
				ref={rootRef}
				data-inview={inView ? "" : undefined}
				onPointerLeave={() => setActive(null)}
				className={`group relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16 ${
					align === "center" ? "lg:items-center" : "lg:items-start"
				}`}
			>
				<svg
					ref={svgRef}
					viewBox={`0 0 ${width} ${height}`}
					role="img"
					aria-labelledby={`${name}-title ${name}-desc`}
					className="relative z-10 mx-auto w-full max-w-[480px] font-mono"
				>
					<title id={`${name}-title`}>{title}</title>
					<desc id={`${name}-desc`}>{description}</desc>
					{children}
					{hitOrder.map((a) => (
						<rect
							key={a.id}
							x={a.box[0]}
							y={a.box[1]}
							width={a.box[2]}
							height={a.box[3]}
							fill="transparent"
							onPointerEnter={(e) =>
								e.pointerType === "mouse" && setActive(a.id)
							}
							onPointerLeave={(e) =>
								e.pointerType === "mouse" && setActive(null)
							}
						/>
					))}
					{highlight && (
						<rect
							x={highlight.x}
							y={highlight.y}
							width={highlight.right - highlight.x}
							height={highlight.bottom - highlight.y}
							rx="6"
							strokeDasharray="4 3"
							className="pointer-events-none fill-neutral-100/5 stroke-neutral-300"
						/>
					)}
					{annotations.map((a, i) => {
						const on = active === a.id;
						return (
							<a
								key={a.id}
								href={`#${anchor(a.id)}`}
								tabIndex={-1}
								onPointerEnter={(e) =>
									e.pointerType === "mouse" && setActive(a.id)
								}
								onClick={(e) => {
									setActive(a.id);
									if (window.matchMedia(WIDE).matches) e.preventDefault();
								}}
								className="cursor-pointer"
							>
								<circle
									cx={a.marker[0]}
									cy={a.marker[1]}
									r="9"
									className={`transition-colors duration-200 ${
										on
											? "fill-neutral-100 stroke-neutral-100"
											: "fill-canvas stroke-neutral-500"
									}`}
								/>
								<text
									x={a.marker[0]}
									y={a.marker[1] + 3.5}
									textAnchor="middle"
									className={`text-[10px] font-semibold ${
										on ? "fill-neutral-950" : "fill-neutral-200"
									}`}
								>
									{i + 1}
								</text>
							</a>
						);
					})}
				</svg>

				<ol
					aria-label={`Forklaring til ${title}`}
					className="relative z-10 space-y-1"
				>
					{annotations.map((a, i) => {
						const on = active === a.id;
						return (
							<li
								key={a.id}
								id={anchor(a.id)}
								ref={(el) => {
									if (el) itemRefs.current.set(a.id, el);
									else itemRefs.current.delete(a.id);
								}}
								onPointerEnter={(e) =>
									e.pointerType === "mouse" && setActive(a.id)
								}
								className={`scroll-mt-24 rounded-md border p-3 transition-colors duration-200 ${
									on
										? "border-neutral-700 bg-neutral-900/60"
										: "border-transparent"
								}`}
							>
								<button
									type="button"
									onFocus={() => setActive(a.id)}
									onBlur={() => setActive(null)}
									onClick={() => setActive(a.id)}
									className="flex w-full items-center gap-3 text-left text-sm font-medium text-neutral-100 focus-visible:outline-none"
								>
									<span
										aria-hidden="true"
										className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border font-mono text-[10px] transition-colors duration-200 ${
											on
												? "border-neutral-100 bg-neutral-100 text-neutral-950"
												: "border-neutral-600 text-neutral-300"
										}`}
									>
										{i + 1}
									</span>
									{a.title}
								</button>
								<p className="text-muted mt-1.5 pl-[30px] text-sm">
									<RichText text={a.body} />
								</p>
							</li>
						);
					})}
				</ol>

				{inView && lines.length > 0 && (
					<svg
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 z-0 hidden size-full overflow-visible lg:block"
					>
						{lines.map((l) => (
							<path
								key={l.id}
								d={`M${l.x1} ${l.y1}H${l.gx}V${l.y2}H${l.x2}`}
								pathLength={1}
								fill="none"
								strokeDasharray="1"
								className={`motion-safe:animate-draw transition-colors duration-200 ${
									active === l.id ? "stroke-neutral-300" : "stroke-neutral-800"
								}`}
							/>
						))}
					</svg>
				)}
			</div>
			<figcaption id={`${name}-caption`} className="text-muted mt-6 text-sm">
				{caption}
			</figcaption>
		</figure>
	);
}

/** Decorative isometric stack of plates, drawn in the SOC diagram line style. */

const W = 120;
const H = 69; // W * tan(30°): true isometric
const T = 6; // plate thickness
const GAP = 30;
const CX = 80;
const TOP_Y = 44;

function plate(cy: number) {
	const top = `M${CX} ${cy - H / 2}L${CX + W / 2} ${cy}L${CX} ${cy + H / 2}L${CX - W / 2} ${cy}Z`;
	const side = `M${CX - W / 2} ${cy}V${cy + T}L${CX} ${cy + H / 2 + T}L${CX + W / 2} ${cy + T}V${cy}`;
	const front = `M${CX} ${cy + H / 2}V${cy + H / 2 + T}`;
	return { top, side, front };
}

const plates = [2, 1, 0].map((i) => ({ i, cy: TOP_Y + i * GAP }));

export function StackArt({ className = "" }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 160 160"
			aria-hidden="true"
			className={className}
			strokeLinejoin="round"
		>
			{/* dashed risers between the plates */}
			{[CX - W / 2, CX, CX + W / 2].map((x) => (
				<line
					key={x}
					x1={x}
					x2={x}
					y1={TOP_Y + (x === CX ? H / 2 : 0)}
					y2={TOP_Y + 2 * GAP + (x === CX ? H / 2 : 0)}
					strokeDasharray="2 3"
					className="stroke-neutral-800"
				/>
			))}

			{plates.map(({ i, cy }) => {
				const { top, side, front } = plate(cy);
				const delay = { animationDelay: `${200 + (2 - i) * 180}ms` };
				const lead = i === 0;
				return (
					<g key={i}>
						<path d={`${side}Z`} className="fill-canvas" />
						<path d={top} className={lead ? "fill-surface" : "fill-canvas"} />
						<path
							d={side}
							pathLength={1}
							strokeDasharray="1"
							style={delay}
							className="motion-safe:animate-draw fill-none stroke-neutral-800"
						/>
						<path d={front} className="stroke-neutral-800" />
						<path
							d={top}
							pathLength={1}
							strokeDasharray="1"
							style={delay}
							className={`motion-safe:animate-draw fill-none ${lead ? "stroke-neutral-500" : "stroke-neutral-700"}`}
						/>
					</g>
				);
			})}

			{/* a small block on the top plate */}
			<g
				className="motion-safe:animate-pop"
				style={{ animationDelay: "900ms" }}
			>
				<path
					d={`M${CX} ${TOP_Y - 20}L${CX + 17} ${TOP_Y - 10}L${CX} ${TOP_Y}L${CX - 17} ${TOP_Y - 10}Z`}
					className="fill-neutral-200"
				/>
				<path
					d={`M${CX - 17} ${TOP_Y - 10}V${TOP_Y - 4}L${CX} ${TOP_Y + 6}V${TOP_Y}Z`}
					className="fill-neutral-500"
				/>
				<path
					d={`M${CX + 17} ${TOP_Y - 10}V${TOP_Y - 4}L${CX} ${TOP_Y + 6}V${TOP_Y}Z`}
					className="fill-neutral-700"
				/>
			</g>
		</svg>
	);
}

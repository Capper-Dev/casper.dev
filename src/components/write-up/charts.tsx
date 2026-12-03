import { formatNumber } from "@/lib/format";

const SPARK_W = 240;
const SPARK_H = 40;
const SPARK_PAD = 4;
const DAY_MS = 86_400_000;

export const signed = (n: number, digits = 0) => {
	const abs = Math.abs(n).toLocaleString("da-DK", {
		maximumFractionDigits: digits,
	});
	return n > 0 ? `+${abs}` : n < 0 ? `−${abs}` : "±0";
};

export const changeTone = (n: number) =>
	n < 0 ? "text-emerald-400" : n > 0 ? "text-red-400" : "text-muted";

export const shortDate = (date: string) =>
	`${date.slice(8, 10)}.${date.slice(5, 7)}`;

export function sinceLabel(prev: string, last: string) {
	const days = (Date.parse(last) - Date.parse(prev)) / DAY_MS;
	return days === 1 ? "siden i går" : `siden ${shortDate(prev)}`;
}

export function Sparkline({
	points,
	label,
	start,
	end,
}: {
	points: { key: string; title: string; value: number }[];
	label: string;
	start: string;
	end: string;
}) {
	const values = points.map((p) => p.value);
	const min = Math.min(...values);
	const max = Math.max(...values);
	const range = max - min || 1;
	const step = (SPARK_W - SPARK_PAD * 2) / Math.max(1, points.length - 1);
	const coords = points.map((p, i) => ({
		...p,
		x: SPARK_PAD + i * step,
		y: SPARK_PAD + (1 - (p.value - min) / range) * (SPARK_H - SPARK_PAD * 2),
	}));
	const last = coords.at(-1);

	return (
		<figure className="mt-4">
			<svg
				viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
				preserveAspectRatio="none"
				role="img"
				aria-label={`${label}: ${values.map(formatNumber).join(", ")}`}
				className="h-10 w-full overflow-visible"
			>
				<polyline
					points={coords.map((c) => `${c.x},${c.y}`).join(" ")}
					fill="none"
					strokeWidth="2"
					strokeLinejoin="round"
					strokeLinecap="round"
					vectorEffect="non-scaling-stroke"
					className="stroke-neutral-400"
				/>
				{coords.map((c) => (
					<rect
						key={c.key}
						x={c.x - step / 2}
						y="0"
						width={step}
						height={SPARK_H}
						fill="transparent"
					>
						<title>{`${c.title}: ${formatNumber(c.value)}`}</title>
					</rect>
				))}
				{last && (
					<circle
						cx={last.x}
						cy={last.y}
						r="3"
						strokeWidth="2"
						vectorEffect="non-scaling-stroke"
						className="stroke-surface fill-neutral-100"
					/>
				)}
			</svg>
			<figcaption className="text-muted mt-1 flex justify-between font-mono text-[11px]">
				<span>{start}</span>
				<span>{end}</span>
			</figcaption>
		</figure>
	);
}

export function DayBars({
	days,
	label,
	totalLabel,
	partLabel,
	partClass,
}: {
	days: { date: string; total: number; part: number }[];
	label: string;
	totalLabel: string;
	partLabel: string;
	partClass: string;
}) {
	const max = Math.max(1, ...days.map((d) => d.total));
	const first = days[0];
	const last = days.at(-1);

	return (
		<figure className="mt-4">
			<div
				role="img"
				aria-label={`${label}: ${days
					.map(
						(d) => `${shortDate(d.date)} ${d.total} (${d.part} ${partLabel})`,
					)
					.join(", ")}`}
				className="flex h-24 items-end gap-0.5"
			>
				{days.map((d) => (
					<span
						key={d.date}
						title={`${shortDate(d.date)}: ${formatNumber(d.total)} ${totalLabel} · ${formatNumber(d.part)} ${partLabel}`}
						className="flex min-w-0 flex-1 flex-col justify-end overflow-hidden rounded-t-[2px] bg-neutral-700"
						style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }}
					>
						<span
							className={`block ${partClass}`}
							style={{
								height: `${d.total > 0 ? Math.min(100, (d.part / d.total) * 100) : 0}%`,
							}}
						/>
					</span>
				))}
			</div>
			{first && last && (
				<figcaption className="text-muted mt-1 flex justify-between font-mono text-[11px]">
					<span>{shortDate(first.date)}</span>
					<span>{shortDate(last.date)}</span>
				</figcaption>
			)}
		</figure>
	);
}

export function SplitBar({
	label,
	parts,
}: {
	label: string;
	parts: { key: string; value: number; className: string }[];
}) {
	const total = parts.reduce((s, p) => s + p.value, 0);
	return (
		<div
			role="img"
			aria-label={`${label}: ${parts.map((p) => formatNumber(p.value)).join(" / ")}`}
			className="flex h-3 gap-0.5 overflow-hidden rounded-sm bg-neutral-900"
		>
			{total > 0 &&
				parts.map((p) =>
					p.value > 0 ? (
						<span
							key={p.key}
							className={`h-full ${p.className}`}
							style={{ flexGrow: p.value }}
						/>
					) : null,
				)}
		</div>
	);
}

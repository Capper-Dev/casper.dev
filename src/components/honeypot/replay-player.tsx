"use client";

import "asciinema-player/dist/bundle/asciinema-player.css";
import { create, type Player } from "asciinema-player";
import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { type AttackPattern, explainCommand } from "@/lib/attack-patterns";
import { type Cast, groupMarkers, parseCast, toTerminal } from "@/lib/cast";
import { lab } from "@/lib/honeypot";

const { replay } = lab;

type Loaded = { cast: Cast };

const COLS = 72;
const ROWS = 22;

function Explanation({ pattern }: { pattern: AttackPattern }) {
	return (
		<div className="mt-3">
			<p className="text-sm text-neutral-300">
				<RichText text={pattern.explain} />
			</p>
			{pattern.blocked && (
				<p className="mt-2 text-sm text-red-400">{pattern.blocked}</p>
			)}
			<ul className="mt-2 flex flex-wrap gap-1.5">
				{pattern.mitre.map((t) => (
					<li key={t.id}>
						<Badge>
							{t.id}
							{t.likely ? ` · ${replay.likely}` : ""}
						</Badge>
					</li>
				))}
			</ul>
		</div>
	);
}

function StepButton({
	time,
	label,
	on,
	onClick,
}: {
	time?: number;
	label: string;
	on: boolean;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-current={on ? "step" : undefined}
			className={`grid w-full grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-2 rounded-sm px-2 py-1 text-left font-mono text-xs transition-colors duration-200 focus-visible:outline focus-visible:outline-neutral-500 ${
				on
					? "bg-neutral-900 text-neutral-100"
					: "text-muted hover:text-neutral-200"
			}`}
		>
			<span className="tabular-nums">
				{time !== undefined ? `${time.toFixed(1)}s` : ""}
			</span>
			<span className="truncate">{label}</span>
		</button>
	);
}

export function ReplayPlayer() {
	const [sessionIndex, setSessionIndex] = useState(0);
	const [loaded, setLoaded] = useState<Loaded | null>(null);
	const [error, setError] = useState(false);
	const [playing, setPlaying] = useState(false);
	const [speed, setSpeed] = useState(1);
	const [current, setCurrent] = useState(-1);
	const containerRef = useRef<HTMLDivElement>(null);
	const playerRef = useRef<Player | null>(null);
	const resumeRef = useRef<{ time: number; play: boolean }>({
		time: 0,
		play: false,
	});
	const session = replay.sessions[sessionIndex] ?? replay.sessions[0];

	useEffect(() => {
		if (!session) return;
		const controller = new AbortController();
		setLoaded(null);
		setError(false);
		setCurrent(-1);
		setPlaying(false);
		resumeRef.current = { time: 0, play: false };
		fetch(`${replay.base}${session.file}`, { signal: controller.signal })
			.then((r) => (r.ok ? r.text() : Promise.reject(new Error("fetch"))))
			.then((text) => setLoaded({ cast: parseCast(text) }))
			.catch(() => {
				if (!controller.signal.aborted) setError(true);
			});
		return () => controller.abort();
	}, [session]);

	useEffect(() => {
		const el = containerRef.current;
		if (!el || !loaded) return;
		const { time, play } = resumeRef.current;
		const player = create(
			{ data: toTerminal(loaded.cast, COLS, ROWS), parser: "asciicast" },
			el,
			{
				controls: false,
				fit: "width",
				theme: "site",
				speed,
				startAt: time,
				autoPlay: play,
				idleTimeLimit: 2,
				terminalFontFamily: "var(--font-geist-mono), ui-monospace, monospace",
			},
		);
		player.addEventListener("marker", (e) => setCurrent(e.index));
		player.addEventListener("play", () => setPlaying(true));
		player.addEventListener("playing", () => setPlaying(true));
		player.addEventListener("pause", () => setPlaying(false));
		player.addEventListener("ended", () => setPlaying(false));
		playerRef.current = player;
		return () => {
			player.dispose();
			playerRef.current = null;
		};
	}, [loaded, speed]);

	const changeSpeed = (next: number) => {
		const player = playerRef.current;
		if (player)
			resumeRef.current = { time: player.getCurrentTime(), play: playing };
		setSpeed(next);
	};

	const toggle = () => {
		const player = playerRef.current;
		if (!player) return;
		if (playing) void player.pause();
		else void player.play();
	};

	const jump = (index: number) => {
		const player = playerRef.current;
		if (!player) return;
		setCurrent(index);
		void player.seek({ marker: index });
	};

	const markers = useMemo(() => loaded?.cast.markers ?? [], [loaded]);
	const groups = useMemo(() => groupMarkers(markers), [markers]);
	const group = groups.find((g) => g.indices.includes(current));
	const labels = (group?.indices ?? []).flatMap((i) => {
		const m = markers[i];
		return m ? [m.label] : [];
	});
	const matched = labels.map((l) => explainCommand(l));
	const patterns = [
		...new Map(
			matched.flatMap((p) => (p ? [[p.id, p] as const] : [])),
		).values(),
	];
	const unknown = matched.some((p) => p === null);
	const single = patterns.length === 1 && !unknown ? patterns[0] : undefined;
	const headline =
		labels.length > 1
			? (single?.group?.(labels) ?? replay.batch(labels.length))
			: null;

	return (
		<div>
			<fieldset className="flex flex-wrap gap-2">
				<legend className="sr-only">{replay.sessionsLabel}</legend>
				{replay.sessions.map((s, i) => (
					<button
						key={s.id}
						type="button"
						aria-pressed={i === sessionIndex}
						onClick={() => setSessionIndex(i)}
						className={`rounded-sm border px-3 py-1.5 font-mono text-xs transition-colors duration-200 focus-visible:outline focus-visible:outline-neutral-500 ${
							i === sessionIndex
								? "border-neutral-500 text-neutral-100"
								: "text-muted border-neutral-800 hover:text-neutral-200"
						}`}
					>
						{s.label}
					</button>
				))}
			</fieldset>

			{session && (
				<p className="mt-4 text-sm text-neutral-400">
					<span className={`${labelClass} mr-2`}>{replay.introLabel}</span>
					<RichText text={session.intro} />
				</p>
			)}

			<div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
				<div className="min-w-0">
					<div className="overflow-hidden rounded-md border border-neutral-800 bg-black/40">
						{error ? (
							<p className="text-muted p-6 text-sm">{replay.error}</p>
						) : (
							<div ref={containerRef} className="min-h-40" />
						)}
					</div>
					<div className="mt-3 flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={toggle}
							disabled={!loaded}
							className="inline-flex items-center gap-2 rounded-sm border border-neutral-700 px-3 py-1.5 font-mono text-xs text-neutral-100 transition-colors duration-200 hover:border-neutral-500 focus-visible:outline focus-visible:outline-neutral-500 disabled:opacity-40"
						>
							{playing ? (
								<Pause aria-hidden="true" className="size-3.5" />
							) : (
								<Play aria-hidden="true" className="size-3.5" />
							)}
							{playing ? replay.controls.pause : replay.controls.play}
						</button>
						<fieldset className="flex gap-1">
							<legend className="sr-only">{replay.controls.speed}</legend>
							{replay.controls.speeds.map((s) => (
								<button
									key={s}
									type="button"
									aria-pressed={s === speed}
									onClick={() => changeSpeed(s)}
									className={`rounded-sm border px-2 py-1.5 font-mono text-xs tabular-nums transition-colors duration-200 focus-visible:outline focus-visible:outline-neutral-500 ${
										s === speed
											? "border-neutral-500 text-neutral-100"
											: "text-muted border-neutral-800 hover:text-neutral-200"
									}`}
								>
									{s}×
								</button>
							))}
						</fieldset>
					</div>
				</div>

				<aside
					aria-live="polite"
					className={`${cardClass} self-start p-4 lg:sticky lg:top-16`}
				>
					<h3 className={labelClass}>{replay.explanationTitle}</h3>
					{labels.length === 0 ? (
						<p className="text-muted mt-3 text-sm">{replay.waiting}</p>
					) : (
						<>
							{headline ? (
								<p className="mt-3 text-sm font-medium text-neutral-100">
									{headline}
								</p>
							) : null}
							{!single?.group || labels.length === 1 ? (
								<ul className="mt-3 space-y-1">
									{labels.slice(0, 4).map((label) => (
										<li key={label}>
											<code className="bg-surface-strong line-clamp-3 block rounded-sm border border-neutral-800 px-2 py-1 font-mono text-xs break-all text-neutral-200">
												{label}
											</code>
										</li>
									))}
									{labels.length > 4 && (
										<li className="text-muted font-mono text-[11px]">
											{replay.more(labels.length - 4)}
										</li>
									)}
								</ul>
							) : null}
							{patterns.map((p) => (
								<Explanation key={p.id} pattern={p} />
							))}
							{unknown && (
								<p className="text-muted mt-3 text-sm">{replay.unknown}</p>
							)}
						</>
					)}
				</aside>
			</div>

			{groups.length > 0 && (
				<div className="mt-5">
					<h3 className={`${labelClass} mb-2`}>
						{replay.controls.steps} · {groups.length}
					</h3>
					<ol className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
						{groups.map((g) => {
							const first = g.indices[0] ?? 0;
							const on = g.indices.includes(current);
							const firstLabel = markers[first]?.label ?? "";
							if (g.indices.length === 1)
								return (
									<li key={first}>
										<StepButton
											time={g.time}
											label={firstLabel}
											on={on}
											onClick={() => jump(first)}
										/>
									</li>
								);
							return (
								<li key={first}>
									<details
										onToggle={(e) => {
											if (e.currentTarget.open) jump(first);
										}}
									>
										<summary
											className={`grid cursor-pointer list-none grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-2 rounded-sm px-2 py-1 font-mono text-xs transition-colors duration-200 focus-visible:outline focus-visible:outline-neutral-500 [&::-webkit-details-marker]:hidden ${
												on
													? "bg-neutral-900 text-neutral-100"
													: "text-muted hover:text-neutral-200"
											}`}
										>
											<span className="tabular-nums">{g.time.toFixed(1)}s</span>
											<span className="truncate">
												{replay.batch(g.indices.length)} · {firstLabel}
											</span>
										</summary>
										<ol className="ml-[3.25rem] border-l border-neutral-800 pl-2">
											{g.indices.map((i) => (
												<li key={i}>
													<StepButton
														label={markers[i]?.label ?? ""}
														on={i === current}
														onClick={() => jump(i)}
													/>
												</li>
											))}
										</ol>
									</details>
								</li>
							);
						})}
					</ol>
				</div>
			)}

			{session && (
				<p className="mt-5 text-sm text-neutral-300">
					<span className={`${labelClass} mr-2`}>{replay.conclusionLabel}</span>
					<RichText text={session.conclusion} />
				</p>
			)}
		</div>
	);
}

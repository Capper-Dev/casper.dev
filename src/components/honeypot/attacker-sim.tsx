"use client";

import { Check } from "lucide-react";
import {
	type FormEvent,
	type KeyboardEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { Badge } from "@/components/ui/badge";
import { cardClass, labelClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { lab } from "@/lib/honeypot";
import {
	MISSIONS,
	prompt,
	type SimAlert,
	type SimLine,
	type SimState,
	start,
	submit,
} from "@/lib/honeypot-sim";

const { sim } = lab;

type Line = SimLine & { key: number };

const levelDot = (level: number) =>
	level >= 12 ? "bg-red-400" : level >= 7 ? "bg-amber-400" : "bg-neutral-500";

const clock = (ms: number) =>
	new Date(ms).toLocaleTimeString("da-DK", { hour12: false });

function AlertRow({ alert }: { alert: SimAlert }) {
	return (
		<li className="border-b border-neutral-900 py-2.5 last:border-b-0">
			<div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]">
				<span className="text-muted tabular-nums">{clock(alert.at)}</span>
				<span className="text-neutral-200">{alert.id}</span>
				<span className="text-muted inline-flex items-center gap-1">
					<span
						aria-hidden="true"
						className={`size-1.5 rounded-full ${levelDot(alert.level)}`}
					/>
					{alert.level} · {sim.levelLabel(alert.level)}
				</span>
				{alert.mitre && <Badge>{alert.mitre}</Badge>}
			</div>
			<p className="mt-1 text-xs text-neutral-300">{alert.description}</p>
			<code className="text-muted mt-0.5 block truncate font-mono text-[11px]">
				{alert.detail}
			</code>
		</li>
	);
}

export function AttackerSim() {
	const [state, setState] = useState<SimState>(() => start(Date.now()).state);
	const [lines, setLines] = useState<Line[]>([]);
	const [input, setInput] = useState("");
	const [finished, setFinished] = useState(false);
	const [showMissions, setShowMissions] = useState(true);
	const [historyIndex, setHistoryIndex] = useState<number | null>(null);
	const keyRef = useRef(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const scrollRef = useRef<HTMLDivElement>(null);

	const lineCount = lines.length;
	useEffect(() => {
		const el = scrollRef.current;
		if (el && lineCount >= 0) el.scrollTop = el.scrollHeight;
	}, [lineCount]);

	const send = (value: string) => {
		const result = submit(state, value, Date.now());
		const added = result.lines.map((l) => ({ ...l, key: keyRef.current++ }));
		setLines((prev) => (result.clear ? [] : [...prev, ...added]));
		setState(result.state);
		setInput("");
		setHistoryIndex(null);
		if (result.finished) setFinished(true);
	};

	const onSubmit = (e: FormEvent) => {
		e.preventDefault();
		send(input);
	};

	const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
		if (state.phase !== "shell") return;
		if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
		e.preventDefault();
		const { history } = state;
		if (history.length === 0) return;
		const current = historyIndex ?? history.length;
		const next =
			e.key === "ArrowUp"
				? Math.max(0, current - 1)
				: Math.min(history.length, current + 1);
		setHistoryIndex(next);
		setInput(history[next] ?? "");
	};

	const suggest = (value: string) => {
		setInput(value);
		inputRef.current?.focus();
	};

	const reset = () => {
		setState(start(Date.now()).state);
		setLines([]);
		setInput("");
		setFinished(false);
		setHistoryIndex(null);
		inputRef.current?.focus();
	};

	const suggestions =
		state.phase === "shell"
			? sim.suggestions.shell
			: state.phase === "password"
				? sim.suggestions.password
				: state.phase === "login"
					? sim.suggestions.login
					: [];
	const closed = state.phase === "closed";

	return (
		<div>
			<p className="rounded-md border border-neutral-800 px-4 py-2.5 text-sm text-neutral-300">
				{sim.banner}
			</p>

			<div className="mt-4 flex items-center justify-between gap-3">
				<h3 className={labelClass}>{sim.missionsTitle}</h3>
				<button
					type="button"
					onClick={() => setShowMissions((v) => !v)}
					aria-expanded={showMissions}
					className="text-muted font-mono text-[11px] tracking-widest uppercase transition-colors duration-200 hover:text-neutral-200 focus-visible:outline focus-visible:outline-neutral-500"
				>
					{showMissions ? sim.missionsToggle.hide : sim.missionsToggle.show}
				</button>
			</div>
			{showMissions && (
				<ol className="mt-2 grid gap-2 sm:grid-cols-2">
					{MISSIONS.map((m, i) => {
						const done = state.missions.includes(m);
						return (
							<li
								key={m}
								className={`flex gap-3 rounded-md border p-3 text-sm ${
									done ? "border-neutral-700" : "border-neutral-900"
								}`}
							>
								<span
									aria-hidden="true"
									className={`flex size-5 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px] ${
										done
											? "border-emerald-400/50 text-emerald-400"
											: "text-muted border-neutral-700"
									}`}
								>
									{done ? <Check className="size-3" strokeWidth={3} /> : i + 1}
								</span>
								<span className="min-w-0">
									<span
										className={done ? "text-neutral-100" : "text-neutral-300"}
									>
										{sim.missions[m].title}
									</span>
									{done && <span className="sr-only"> ({sim.doneLabel})</span>}
									{done && (
										<span className="text-muted mt-1 block text-xs">
											{sim.missions[m].done}
										</span>
									)}
								</span>
							</li>
						);
					})}
				</ol>
			)}

			<div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
				<div className="min-w-0">
					<div className="overflow-hidden rounded-md border border-neutral-800 bg-black/40">
						<div
							ref={scrollRef}
							role="log"
							aria-label={sim.terminalLabel}
							onClick={() => inputRef.current?.focus()}
							onKeyDown={() => inputRef.current?.focus()}
							className="h-72 overflow-y-auto px-4 pt-3 font-mono text-[12px] leading-relaxed break-all whitespace-pre-wrap"
						>
							{lines.map((line) => (
								<div
									key={line.key}
									className={
										line.kind === "note"
											? "text-red-400"
											: line.kind === "input"
												? "text-neutral-100"
												: "text-neutral-400"
									}
								>
									{line.text || " "}
								</div>
							))}
							{!closed && (
								<form onSubmit={onSubmit} className="flex pb-3">
									<label
										htmlFor="sim-input"
										className="shrink-0 text-neutral-100"
									>
										{prompt(state)}
									</label>
									<input
										id="sim-input"
										ref={inputRef}
										value={input}
										onChange={(e) => setInput(e.target.value)}
										onKeyDown={onKeyDown}
										type={state.phase === "password" ? "password" : "text"}
										aria-label={sim.inputLabel}
										autoComplete="off"
										autoCapitalize="none"
										autoCorrect="off"
										spellCheck={false}
										maxLength={256}
										className="min-w-0 flex-1 bg-transparent text-neutral-100 caret-neutral-100 outline-none"
									/>
								</form>
							)}
						</div>
					</div>

					{state.phase !== "shell" && !closed && (
						<p className="text-muted mt-2 text-xs">
							<RichText text={sim.hintLogin} />
						</p>
					)}
					{suggestions.length > 0 && (
						<div className="mt-3 flex flex-wrap items-center gap-2">
							<span className={labelClass}>{sim.suggestionsLabel}</span>
							{suggestions.map((s) => (
								<button
									key={s}
									type="button"
									onClick={() => suggest(s)}
									className="rounded-sm border border-neutral-800 px-2 py-1 font-mono text-xs text-neutral-300 transition-colors duration-200 hover:border-neutral-600 hover:text-neutral-100 focus-visible:outline focus-visible:outline-neutral-500"
								>
									{s}
								</button>
							))}
						</div>
					)}
				</div>

				<section
					aria-label={sim.socLabel}
					className={`${cardClass} self-start p-4`}
				>
					<h3 className={`${labelClass} flex items-center justify-between`}>
						{sim.socTitle}
						<span className="tabular-nums">{state.alerts.length}</span>
					</h3>
					{state.alerts.length === 0 ? (
						<p className="text-muted mt-3 text-sm">{sim.socEmpty}</p>
					) : null}
					<ol
						aria-live="polite"
						aria-relevant="additions"
						className="mt-2 max-h-80 overflow-y-auto pr-1"
					>
						{[...state.alerts].reverse().map((a) => (
							<AlertRow key={a.seq} alert={a} />
						))}
					</ol>
				</section>
			</div>

			{finished && (
				<div className={`mt-6 ${cardClass} p-5`}>
					<h3 className={labelClass}>{sim.summary.title}</h3>
					<p className="mt-3 text-neutral-200">
						{sim.summary.steps(state.missions.length, MISSIONS.length)}{" "}
						{sim.summary.alerts(state.alerts.length)}
						{state.downloadBlocked
							? sim.summary.blocked
							: sim.summary.notBlocked}
					</p>
					<ol className="mt-4 flex flex-wrap items-center gap-1.5">
						{state.alerts.map((a) => (
							<li
								key={a.seq}
								title={`${clock(a.at)} · ${a.id} · ${a.description}`}
								className="flex items-center gap-1 rounded-sm border border-neutral-800 px-1.5 py-0.5 font-mono text-[10px] text-neutral-300"
							>
								<span
									aria-hidden="true"
									className={`size-1.5 rounded-full ${levelDot(a.level)}`}
								/>
								{a.id}
							</li>
						))}
					</ol>
					<button
						type="button"
						onClick={reset}
						className="mt-5 rounded-sm border border-neutral-700 px-3 py-1.5 font-mono text-xs text-neutral-100 transition-colors duration-200 hover:border-neutral-500 focus-visible:outline focus-visible:outline-neutral-500"
					>
						{sim.summary.retry}
					</button>
				</div>
			)}
		</div>
	);
}

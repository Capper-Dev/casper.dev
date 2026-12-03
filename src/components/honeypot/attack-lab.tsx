"use client";

import dynamic from "next/dynamic";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { lab } from "@/lib/honeypot";

function Loading() {
	return <p className="text-muted py-10 text-center text-sm">{lab.loading}</p>;
}

const ReplayPlayer = dynamic(
	() => import("./replay-player").then((m) => m.ReplayPlayer),
	{ ssr: false, loading: Loading },
);

const AttackerSim = dynamic(
	() => import("./attacker-sim").then((m) => m.AttackerSim),
	{ ssr: false, loading: Loading },
);

const TABS = ["replay", "simulate"] as const;
type Tab = (typeof TABS)[number];

export function AttackLab() {
	const [tab, setTab] = useState<Tab>("replay");
	const id = useId();
	const refs = useRef(new Map<Tab, HTMLButtonElement>());

	const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
		e.preventDefault();
		const index = TABS.indexOf(tab);
		const next =
			TABS[
				(index + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length
			];
		if (!next) return;
		setTab(next);
		refs.current.get(next)?.focus();
	};

	return (
		<div>
			<div
				role="tablist"
				aria-label={lab.tabsLabel}
				onKeyDown={onKeyDown}
				className="flex border-b border-neutral-800"
			>
				{TABS.map((t) => {
					const on = t === tab;
					return (
						<button
							key={t}
							ref={(el) => {
								if (el) refs.current.set(t, el);
								else refs.current.delete(t);
							}}
							type="button"
							role="tab"
							id={`${id}-${t}-tab`}
							aria-selected={on}
							aria-controls={`${id}-${t}-panel`}
							tabIndex={on ? 0 : -1}
							onClick={() => setTab(t)}
							className={`-mb-px border-b-2 px-4 py-3 font-mono text-[11px] tracking-widest uppercase transition-colors duration-200 focus-visible:outline focus-visible:outline-neutral-500 ${
								on
									? "border-neutral-100 text-neutral-100"
									: "text-muted border-transparent hover:text-neutral-200"
							}`}
						>
							{lab.tabs[t]}
						</button>
					);
				})}
			</div>
			<div
				role="tabpanel"
				id={`${id}-${tab}-panel`}
				aria-labelledby={`${id}-${tab}-tab`}
				className="pt-6"
			>
				{tab === "replay" ? <ReplayPlayer /> : <AttackerSim />}
			</div>
		</div>
	);
}

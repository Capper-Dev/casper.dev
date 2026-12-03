"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { controlClass } from "@/components/ui/styles";
import { pad2 } from "@/lib/format";

type Item = { id: string; title: string };

export default function PresentationController({
	items,
	start,
	onExit,
}: {
	items: Item[];
	start: number;
	onExit: () => void;
}) {
	const [index, setIndex] = useState(start);
	const indexRef = useRef(start);
	const last = items.length - 1;

	useEffect(() => {
		const root = document.documentElement;
		root.setAttribute("data-present", "");
		return () => {
			root.removeAttribute("data-present");
			for (const el of document.querySelectorAll("[data-current]")) {
				el.removeAttribute("data-current");
			}
			const id = items[indexRef.current]?.id;
			if (id) document.getElementById(id)?.scrollIntoView();
		};
	}, [items]);

	useEffect(() => {
		indexRef.current = index;
		const id = items[index]?.id;
		for (const el of document.querySelectorAll("[data-section]")) {
			el.toggleAttribute(
				"data-current",
				el.getAttribute("data-section") === id,
			);
		}
		window.scrollTo({ top: 0 });
		if (id) document.getElementById(id)?.focus({ preventScroll: true });
	}, [index, items]);

	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
			if (e.key === "ArrowRight" || e.key === "PageDown") {
				e.preventDefault();
				setIndex((i) => Math.min(last, i + 1));
			} else if (e.key === "ArrowLeft" || e.key === "PageUp") {
				e.preventDefault();
				setIndex((i) => Math.max(0, i - 1));
			} else if (e.key === "Escape") {
				e.preventDefault();
				onExit();
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [last, onExit]);

	return (
		<nav
			aria-label="Præsentation"
			className="bg-canvas/95 fixed inset-x-0 bottom-0 z-40 border-t border-neutral-900 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
		>
			<div className="mx-auto flex max-w-4xl items-center gap-3">
				<button
					type="button"
					onClick={() => setIndex((i) => Math.max(0, i - 1))}
					disabled={index === 0}
					className={controlClass}
				>
					<ChevronLeft aria-hidden="true" className="size-3.5" />
					<span className="max-sm:sr-only">forrige</span>
				</button>
				<p
					aria-live="polite"
					className="text-muted min-w-0 flex-1 truncate text-center font-mono text-[11px] tracking-widest uppercase"
				>
					<span className="text-neutral-300 tabular-nums">
						{pad2(index + 1)}
					</span>
					<span className="tabular-nums"> / {pad2(items.length)}</span>
					<span className="max-sm:hidden"> · {items[index]?.title}</span>
				</p>
				<button
					type="button"
					onClick={() => setIndex((i) => Math.min(last, i + 1))}
					disabled={index === last}
					className={controlClass}
				>
					<span className="max-sm:sr-only">næste</span>
					<ChevronRight aria-hidden="true" className="size-3.5" />
				</button>
				<button type="button" onClick={onExit} className={controlClass}>
					<X aria-hidden="true" className="size-3.5" />
					<span className="max-sm:sr-only">afslut</span>
					<kbd className="text-muted max-sm:hidden">esc</kbd>
				</button>
			</div>
		</nav>
	);
}

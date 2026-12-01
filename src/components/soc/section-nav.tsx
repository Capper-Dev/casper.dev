"use client";

import { Presentation } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { controlClass, labelClass } from "@/components/ui/styles";
import { pad2 } from "@/lib/format";

const PresentationController = dynamic(
	() => import("./presentation-controller"),
	{ ssr: false },
);

type Item = { id: string; title: string };

function PresentButton({ onClick }: { onClick: () => void }) {
	return (
		<button type="button" onClick={onClick} className={controlClass}>
			<Presentation aria-hidden="true" className="size-3.5" />
			præsentér
		</button>
	);
}

export function SectionNav({ items }: { items: Item[] }) {
	const [current, setCurrent] = useState(items[0]?.id ?? "");
	const [presenting, setPresenting] = useState(false);
	const menuRef = useRef<HTMLDetailsElement>(null);
	const lockRef = useRef<string | null>(null);

	useEffect(() => {
		const sections = items
			.map((item) => document.querySelector(`[data-section="${item.id}"]`))
			.filter((el): el is Element => el !== null);
		const visible = new Set<string>();
		const last = items.at(-1)?.id;
		const update = () => {
			if (lockRef.current) {
				setCurrent(lockRef.current);
				return;
			}
			const root = document.documentElement;
			const atBottom =
				window.innerHeight + window.scrollY >= root.scrollHeight - 2;
			if (atBottom && last) {
				setCurrent(last);
				return;
			}
			const first = items.find((item) => visible.has(item.id));
			if (first) setCurrent(first.id);
		};
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = entry.target.getAttribute("data-section");
					if (!id) continue;
					if (entry.isIntersecting) visible.add(id);
					else visible.delete(id);
				}
				update();
			},
			{ rootMargin: "-15% 0px -70% 0px" },
		);
		const unlock = () => {
			lockRef.current = null;
		};
		for (const section of sections) io.observe(section);
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("wheel", unlock, { passive: true });
		window.addEventListener("touchstart", unlock, { passive: true });
		window.addEventListener("keydown", unlock);
		return () => {
			io.disconnect();
			window.removeEventListener("scroll", update);
			window.removeEventListener("wheel", unlock);
			window.removeEventListener("touchstart", unlock);
			window.removeEventListener("keydown", unlock);
		};
	}, [items]);

	const currentTitle = items.find((item) => item.id === current)?.title;
	const start = () => {
		if (menuRef.current) menuRef.current.open = false;
		setPresenting(true);
	};

	const links = (onNavigate?: () => void) => (
		<ul className="space-y-0.5">
			{items.map((item, i) => {
				const on = item.id === current;
				return (
					<li key={item.id}>
						<a
							href={`#${item.id}`}
							aria-current={on ? "location" : undefined}
							onClick={() => {
								lockRef.current = item.id;
								setCurrent(item.id);
								onNavigate?.();
							}}
							className={`flex gap-3 rounded-sm py-1 font-mono text-[11px] tracking-wider uppercase transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-none ${
								on ? "text-neutral-100" : "text-muted"
							}`}
						>
							<span
								aria-hidden="true"
								className={on ? "text-neutral-300" : "text-muted"}
							>
								{pad2(i)}
							</span>
							{item.title}
						</a>
					</li>
				);
			})}
		</ul>
	);

	return (
		<>
			<div
				data-present-hide=""
				className="bg-canvas/95 sticky top-0 z-30 -mx-6 mb-2 flex items-center gap-3 border-b border-neutral-900 px-6 py-2.5 lg:hidden"
			>
				<details ref={menuRef} className="group relative min-w-0 flex-1">
					<summary className="flex cursor-pointer list-none items-center gap-2 font-mono text-[11px] tracking-widest text-neutral-400 uppercase [&::-webkit-details-marker]:hidden">
						<span className="text-muted">hop til</span>
						<span className="truncate text-neutral-200">{currentTitle}</span>
					</summary>
					<nav
						aria-label="Sektioner"
						className="absolute top-full left-0 mt-3 w-64 rounded-md border border-neutral-800 bg-neutral-950 p-3 shadow-xl shadow-black/50"
					>
						{links(() => {
							if (menuRef.current) menuRef.current.open = false;
						})}
					</nav>
				</details>
				<PresentButton onClick={start} />
			</div>

			<aside data-present-hide="" className="hidden lg:block">
				<nav aria-label="Sektioner" className="sticky top-16">
					<p className={`${labelClass} mb-3`}>indhold</p>
					{links()}
					<div className="mt-6">
						<PresentButton onClick={start} />
					</div>
				</nav>
			</aside>

			{presenting && (
				<PresentationController
					items={items}
					start={Math.max(
						0,
						items.findIndex((item) => item.id === current),
					)}
					onExit={() => setPresenting(false)}
				/>
			)}
		</>
	);
}

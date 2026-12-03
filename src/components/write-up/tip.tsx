"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Placement =
	| { sheet: true }
	| { sheet: false; left: number; top: number; width: number; above: boolean };

const GAP = 8;
const EDGE = 16;
const MAX_WIDTH = 288;

export function Tip({
	title,
	body,
	label,
	className,
	children,
}: {
	title: string;
	body: string;
	label?: string;
	className: string;
	children: ReactNode;
}) {
	const id = useId();
	const triggerRef = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const [pinned, setPinned] = useState(false);
	const [placement, setPlacement] = useState<Placement | null>(null);

	useEffect(() => {
		if (!open) return;
		const place = () => {
			const trigger = triggerRef.current;
			if (!trigger) return;
			if (window.matchMedia("(max-width: 639px)").matches) {
				setPlacement({ sheet: true });
				return;
			}
			const rect = trigger.getBoundingClientRect();
			const width = Math.min(MAX_WIDTH, window.innerWidth - EDGE * 2);
			const left = Math.min(
				Math.max(EDGE, rect.left + rect.width / 2 - width / 2),
				window.innerWidth - EDGE - width,
			);
			const above = rect.top > 200;
			setPlacement({
				sheet: false,
				left,
				width,
				above,
				top: above ? rect.top - GAP : rect.bottom + GAP,
			});
		};
		const close = () => {
			setOpen(false);
			setPinned(false);
		};
		const onPointerDown = (e: PointerEvent) => {
			if (!(e.target instanceof Node && triggerRef.current?.contains(e.target)))
				close();
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			e.preventDefault();
			close();
		};
		place();
		window.addEventListener("scroll", place, { passive: true });
		window.addEventListener("resize", place);
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("scroll", place);
			window.removeEventListener("resize", place);
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	const show = () => setOpen(true);
	const hide = () => {
		if (!pinned) setOpen(false);
	};

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				aria-label={label}
				aria-describedby={id}
				aria-expanded={open}
				onPointerEnter={(e) => e.pointerType === "mouse" && show()}
				onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
				onFocus={show}
				onBlur={hide}
				onClick={() => {
					const next = !pinned;
					setPinned(next);
					setOpen(next);
				}}
				className={className}
			>
				{children}
			</button>
			<span id={id} hidden>
				{`${title}: ${body}`}
			</span>
			{open &&
				placement &&
				createPortal(
					<span
						aria-hidden="true"
						style={
							placement.sheet
								? undefined
								: {
										left: placement.left,
										top: placement.top,
										width: placement.width,
										transform: placement.above
											? "translateY(-100%)"
											: undefined,
									}
						}
						className={`pointer-events-none fixed z-50 block ${
							placement.sheet
								? "inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
								: ""
						}`}
					>
						<span className="motion-safe:animate-pop block rounded-md border border-neutral-700 bg-neutral-900 p-3 text-left shadow-xl shadow-black/50">
							<span className="text-muted block font-mono text-[10px] tracking-widest uppercase">
								{title}
							</span>
							<span className="mt-1 block text-sm leading-relaxed text-neutral-300">
								{body}
							</span>
						</span>
					</span>,
					document.body,
				)}
		</>
	);
}

"use client";

import { useEffect, useState } from "react";

function ago(iso: string, now: number) {
	const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
	if (minutes < 1) return "lige nu";
	if (minutes < 60) return `for ${minutes} min siden`;
	const hours = Math.floor(minutes / 60);
	if (hours < 48) return `for ${hours} t siden`;
	return `for ${Math.floor(hours / 24)} dage siden`;
}

export function LiveAgo({
	iso,
	className = "",
}: {
	iso: string;
	className?: string;
}) {
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		setNow(Date.now());
		const id = window.setInterval(() => setNow(Date.now()), 60_000);
		return () => window.clearInterval(id);
	}, []);

	return (
		<time dateTime={iso} suppressHydrationWarning className={className}>
			{ago(iso, now)}
		</time>
	);
}

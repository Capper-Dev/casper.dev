"use client";

import { useEffect, useState } from "react";

const format = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Europe/Copenhagen",
	hour: "2-digit",
	minute: "2-digit",
	timeZoneName: "short",
});

/** Current time in Denmark, e.g. "14:32 CET" (or CEST in summer). */
export function LocalTime() {
	const [time, setTime] = useState<string | null>(null);

	useEffect(() => {
		const tick = () => setTime(format.format(new Date()));
		tick();
		const id = window.setInterval(tick, 10_000);
		return () => window.clearInterval(id);
	}, []);

	return <span className="tabular-nums">{time ?? "--:--"}</span>;
}

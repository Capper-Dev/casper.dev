import { ImageResponse } from "next/og";
import { colors } from "@/lib/theme";

export const alt = "casper.dev - Casper Truberg's portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
	return new ImageResponse(
		<div
			style={{
				background: colors.canvas,
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				justifyContent: "space-between",
				padding: 96,
				fontFamily: "sans-serif",
			}}
		>
			<div style={{ display: "flex", flexDirection: "column" }}>
				<div
					style={{
						fontSize: 144,
						fontWeight: 700,
						color: colors.text,
						letterSpacing: "-6px",
						lineHeight: 1,
					}}
				>
					casper
				</div>
				<div style={{ marginTop: 28, fontSize: 36, color: colors.muted }}>
					developer &amp; designer from denmark
				</div>
			</div>
			<div
				style={{ fontSize: 24, color: colors.faint, letterSpacing: "0.2em" }}
			>
				CASPER.DEV
			</div>
		</div>,
		size,
	);
}

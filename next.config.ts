import type { NextConfig } from "next";

const devEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

const csp = (wasm: boolean) =>
	`default-src 'self'; script-src 'self' 'unsafe-inline'${devEval}${wasm ? " 'wasm-unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;`;

const securityHeaders = [
	{ key: "Content-Signal", value: "search=yes, ai-train=no" },
	{
		key: "Strict-Transport-Security",
		value: "max-age=63072000; includeSubDomains; preload",
	},
	{ key: "X-Frame-Options", value: "DENY" },
	{ key: "Content-Security-Policy", value: csp(false) },
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{ key: "Cross-Origin-Opener-Policy", value: "same-origin" },
	{
		key: "Permissions-Policy",
		value:
			"camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
	},
];

const nextConfig: NextConfig = {
	poweredByHeader: false,
	async headers() {
		return [
			{ source: "/:path*", headers: securityHeaders },
			{
				source: "/honeypot",
				headers: [{ key: "Content-Security-Policy", value: csp(true) }],
			},
		];
	},
};

export default nextConfig;

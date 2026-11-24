import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteUrl } from "@/lib/content";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

const title = "Casper Truberg - Self-Taught Developer Portfolio";
const description =
	"Hi, I'm Casper Truberg, a self-taught developer building modern web apps with React, TypeScript, and Next.js. Welcome to my portfolio.";

export const viewport: Viewport = {
	themeColor: "#0a0a0a",
	colorScheme: "dark",
};

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: {
		default: title,
		template: "%s | casper.dev",
	},
	description,
	keywords: [
		"Casper Truberg",
		"portfolio",
		"self-taught developer",
		"React developer",
		"TypeScript",
		"Next.js",
		"web development",
		"Denmark",
	],
	authors: [{ name: "Casper Truberg", url: siteUrl }],
	creator: "Casper Truberg",
	formatDetection: { telephone: false },
	alternates: { canonical: "/" },
	openGraph: {
		type: "website",
		siteName: "casper.dev",
		url: "/",
		locale: "en_US",
		title,
		description,
	},
	twitter: {
		card: "summary_large_image",
		title,
		description,
	},
};

const personSchema = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: "Casper Truberg",
	url: siteUrl,
	jobTitle: "Developer & Designer",
	address: { "@type": "PostalAddress", addressCountry: "DK" },
	sameAs: ["https://github.com/Capper-Dev"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={`${geistSans.variable} ${geistMono.variable} bg-[#0a0a0a]`}
		>
			<body className="font-sans text-neutral-100 antialiased">
				{children}
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
				/>
			</body>
		</html>
	);
}

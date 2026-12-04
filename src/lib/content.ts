type Project = {
	title: string;
	href: string;
	private?: boolean;
};

type Contact = {
	label: string;
	href: string;
	type: "email" | "github" | "discord";
};

export const siteUrl = "https://www.casper.dev";

export const projects: Project[] = [
	{ title: "home-soc", href: "/soc" },
	{ title: "honeypot", href: "/honeypot" },
	{ title: "post-quantum", href: "/post-quantum" },
	{ title: "priser", href: "https://priser.casper.dev", private: true },
	{ title: "portfolio", href: "https://github.com/Capper-Dev/casper.dev" },
	{
		title: "fivem-bundler",
		href: "https://github.com/Capper-Dev/fivem-bundler",
	},
	{ title: "vecto3d", href: "https://vecto3d.dk" },
	{ title: "vectordesign", href: "https://vectordesign.dk" },
	{ title: "hidrinks", href: "https://hidrinks.casper.dev" },
	{ title: "cfxfinder", href: "https://cfxfinder.casper.dev" },
];

export const contacts: Contact[] = [
	{
		label: "Email",
		href: "mailto:casper.truberg@outlook.dk",
		type: "email",
	},
	{
		label: "GitHub",
		href: "https://github.com/Capper-Dev",
		type: "github",
	},
	{
		label: "Discord",
		href: "https://discord.com/users/casper.dev",
		type: "discord",
	},
];

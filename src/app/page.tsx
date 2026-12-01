import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { DiscordIcon, GithubIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { linkClass } from "@/components/ui/styles";
import { contacts, projects } from "@/lib/content";

const icons = {
	email: Mail,
	github: GithubIcon,
	discord: DiscordIcon,
};

const STAGGER_MS = 120;

export default function HomePage() {
	return (
		<main className="flex min-h-dvh items-center justify-center px-6 py-16">
			<div className="w-full max-w-md">
				<header className="motion-safe:animate-rise mb-14">
					<h1 className="text-5xl font-bold tracking-tight md:text-6xl">
						casper
					</h1>
					<p className="text-muted mt-3">
						developer &amp; designer from denmark
					</p>
					<nav aria-label="Contact" className="mt-5 flex gap-5">
						{contacts.map((c) => {
							const Icon = icons[c.type];
							const external = c.type !== "email";
							return (
								<a
									key={c.label}
									href={c.href}
									aria-label={c.label}
									target={external ? "_blank" : undefined}
									rel={external ? "noopener noreferrer" : undefined}
									className={linkClass}
								>
									<Icon className="size-4.5" />
								</a>
							);
						})}
					</nav>
				</header>

				<ul aria-label="Projects">
					{projects.map((project, i) => {
						const internal = project.href.startsWith("/");
						const Arrow = internal ? ArrowRight : ArrowUpRight;
						return (
							<li
								key={project.title}
								className="motion-safe:animate-rise-sm"
								style={{ animationDelay: `${(i + 3) * STAGGER_MS}ms` }}
							>
								<a
									href={project.href}
									target={internal ? undefined : "_blank"}
									rel={internal ? undefined : "noopener noreferrer"}
									className={`group inline-flex items-center gap-2 py-3 ${linkClass}`}
								>
									{project.title}
									{project.private && (
										<Badge className="ml-1 transition-colors duration-200 group-hover:border-neutral-700 group-hover:text-neutral-400">
											private
										</Badge>
									)}
									<Arrow
										className="size-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
										strokeWidth={2}
									/>
								</a>
							</li>
						);
					})}
				</ul>
			</div>
		</main>
	);
}

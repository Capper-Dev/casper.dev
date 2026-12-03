import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cardClass, labelClass, linkClass } from "@/components/ui/styles";
import { socRules } from "@/lib/honeypot";

const thClass = "px-4 py-3 font-normal whitespace-nowrap";

export function SocRules() {
	return (
		<>
			<div className={`overflow-x-auto ${cardClass}`}>
				<table className="w-full text-left text-sm">
					<caption className="sr-only">{socRules.caption}</caption>
					<thead className="border-b border-neutral-800">
						<tr className={labelClass}>
							<th scope="col" className={thClass}>
								{socRules.headers.rule}
							</th>
							<th scope="col" className={thClass}>
								{socRules.headers.event}
							</th>
							<th scope="col" className={`${thClass} text-right`}>
								{socRules.headers.level}
							</th>
							<th scope="col" className={`${thClass} text-right`}>
								{socRules.headers.mitre}
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-neutral-900">
						{socRules.rules.map((rule) => (
							<tr key={rule.id}>
								<td className="px-4 py-2.5 font-mono text-neutral-300">
									{rule.id}
								</td>
								<th
									scope="row"
									className="px-4 py-2.5 font-normal text-neutral-300"
								>
									{rule.event}
								</th>
								<td className="px-4 py-2.5 text-right font-mono text-neutral-100 tabular-nums">
									{rule.level}
								</td>
								<td className="text-muted px-4 py-2.5 text-right font-mono">
									{rule.mitre ?? "—"}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p className="mt-4 text-sm text-neutral-400">{socRules.note}</p>
			<p className="text-muted mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
				{socRules.separation}
				<Link
					href={socRules.link.href}
					className={`inline-flex items-center gap-1.5 ${linkClass}`}
				>
					{socRules.link.label}
					<ArrowRight aria-hidden="true" className="size-3.5" strokeWidth={2} />
				</Link>
			</p>
		</>
	);
}

import { cardClass, labelClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { StatusBadge } from "@/components/write-up/status-badge";
import { detectionNote, detections } from "@/lib/soc";

const thClass = "px-4 py-3 font-normal whitespace-nowrap";
const columns = ["test", "mitre-teknik", "regel", "niveau", "resultat"];

export function DetectionsTable() {
	return (
		<>
			<div className={`overflow-x-auto ${cardClass}`}>
				<table className="w-full min-w-[600px] text-left text-sm">
					<caption className="sr-only">Verificerede detections</caption>
					<thead className="border-b border-neutral-800">
						<tr className={labelClass}>
							{columns.map((column) => (
								<th key={column} scope="col" className={thClass}>
									{column}
								</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-neutral-900">
						{detections.map((d) => (
							<tr key={`${d.technique.id}-${d.rule}`} className="align-top">
								<td className="px-4 py-3 text-neutral-400">
									<RichText text={d.test} />
								</td>
								<td className="px-4 py-3">
									<span className="inline-flex flex-col gap-1">
										<span className="w-fit rounded-sm border border-neutral-700 px-1.5 py-px font-mono text-xs text-neutral-200">
											{d.technique.id}
										</span>
										<span className="text-muted text-xs">
											{d.technique.name}
										</span>
									</span>
								</td>
								<td className="px-4 py-3 font-mono text-neutral-300">
									{d.rule}
								</td>
								<td className="px-4 py-3 font-mono text-neutral-300">
									{d.level}
								</td>
								<td className="px-4 py-3">
									<span className="flex flex-col items-start gap-1.5">
										<StatusBadge status={d.status} />
										<span className="whitespace-nowrap text-neutral-300">
											{d.result}
										</span>
									</span>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p className="text-muted mt-4 text-sm">
				<RichText text={detectionNote} />
			</p>
		</>
	);
}

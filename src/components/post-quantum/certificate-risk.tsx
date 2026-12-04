import { cardClass } from "@/components/ui/styles";
import { RichText } from "@/components/write-up/rich-text";
import { StatusBadge } from "@/components/write-up/status-badge";
import { certificate, hsts } from "@/lib/post-quantum";

export function CertificateRisk() {
	return (
		<article className={`${cardClass} p-5`}>
			<header className="flex flex-wrap items-center gap-3">
				<h3 className="font-semibold text-neutral-100">{certificate.title}</h3>
				<StatusBadge status={certificate.status} />
			</header>
			<p className="mt-3 text-sm text-neutral-300">
				<RichText text={certificate.body} />
			</p>
		</article>
	);
}

export function HstsNote() {
	return (
		<p className="text-neutral-300">
			<RichText text={hsts} />
		</p>
	);
}

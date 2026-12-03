export type Technique = { id: string; name: string; likely?: boolean };

export type AttackPattern = {
	id: string;
	match: RegExp[];
	explain: string;
	mitre: Technique[];
	blocked?: string;
	group?: (commands: string[]) => string;
};

const DIR = />(\/[^ ]*?)\/\.f /;

export const attackPatterns: AttackPattern[] = [
	{
		id: "transport-done",
		match: [/echo .*check_[0-9a-f]+_transport_done/],
		explain:
			"Botten sender en unik slutmarkør for at bekræfte, at et tidligere trin er gennemført, sandsynligvis en overførsel af data eller kommandoer. Det er den samme verifikationsmetode som ovenfor.",
		mitre: [{ id: "T1059", name: "Command and Scripting Interpreter" }],
	},
	{
		id: "printf-check",
		match: [/printf .*check_[0-9a-f]+/, /set -- .*check_[0-9a-f]+/],
		explain:
			"Botten sender en unik tekst og tjekker, om svaret kommer præcis tilbage. Det bruges til at bekræfte, at kommandoer virker, og sandsynligvis til at opdage honeypots, fordi en efterligning kan afvige i små detaljer (fx shell-quoting).",
		mitre: [
			{ id: "T1059", name: "Command and Scripting Interpreter" },
			{ id: "T1497", name: "Virtualization/Sandbox Evasion", likely: true },
		],
	},
	{
		id: "menu-escape",
		match: [/^(?:enable|system|shell|sh)$/, /^ping; sh$/],
		explain:
			"Forsøg på at slippe ud af en begrænset router- eller kamera-menu og få en rigtig Linux-shell.",
		mitre: [{ id: "T1059", name: "Command and Scripting Interpreter" }],
	},
	{
		id: "writable-dir",
		match: [/>\/[^ ]+\/\.f && chmod 777/],
		explain:
			"Leder efter en mappe, der både er skrivbar og eksekverbar, til malware.",
		group: (commands) => {
			const dirs = [
				...new Set(
					commands.flatMap((c) => {
						const m = DIR.exec(c);
						return m?.[1] ? [m[1]] : [];
					}),
				),
			].sort();
			return `Prøver ${dirs.length} mapper på én gang: ${dirs.join(", ")}`;
		},
		mitre: [{ id: "T1083", name: "File and Directory Discovery" }],
	},
	{
		id: "busybox-fingerprint",
		match: [/busybox HISILICON/],
		explain:
			"Fingeraftryk: tjekker for BusyBox og afslører HiSilicon-baserede IoT-enheder („applet not found“).",
		mitre: [{ id: "T1082", name: "System Information Discovery" }],
	},
	{
		id: "arch-recon",
		match: [
			/\buname\b/,
			/\/proc\/cpuinfo/,
			/\bnproc\b/,
			/cat \/proc\/self\/exe/,
		],
		explain:
			"Finder styresystem og CPU-arkitektur for at vælge den rigtige malware (ARM, MIPS eller x86).",
		mitre: [{ id: "T1082", name: "System Information Discovery" }],
	},
	{
		id: "download",
		match: [/\b(?:wget|curl|tftp)\b/],
		explain: "Forsøg på at hente malware.",
		blocked: "Blokeret: honeypotten har ingen udgående forbindelser.",
		mitre: [{ id: "T1105", name: "Ingress Tool Transfer" }],
	},
	{
		id: "echo-binary",
		match: [/echo -ne? .*\\x[0-9a-f]{2}/],
		explain:
			"Skriver en binær fil byte for byte via `echo`, når der ikke er wget eller curl.",
		mitre: [
			{ id: "T1105", name: "Ingress Tool Transfer" },
			{ id: "T1027", name: "Obfuscated Files or Information" },
		],
	},
	{
		id: "kill-competition",
		match: [/\b(?:pkill|killall)\b/, /\bkill -9\b/],
		explain:
			"Botnets dræber ofte konkurrerende malware for at få maskinen for sig selv.",
		mitre: [{ id: "T1489", name: "Service Stop" }],
	},
	{
		id: "persistence",
		match: [/crontab/, /\.bashrc/, /authorized_keys/],
		explain:
			"Persistens: sørger for at komme igen efter en genstart, eller lægger sin egen SSH-nøgle ind.",
		mitre: [
			{ id: "T1053", name: "Scheduled Task/Job" },
			{ id: "T1098.004", name: "SSH Authorized Keys" },
		],
	},
	{
		id: "password-change",
		match: [/\b(?:passwd|chpasswd)\b/],
		explain: "Skifter password for at låse andre ude.",
		mitre: [{ id: "T1098", name: "Account Manipulation" }],
	},
];

export function explainCommand(command: string): AttackPattern | null {
	const text = command.trim();
	return (
		attackPatterns.find((p) => p.match.some((re) => re.test(text))) ?? null
	);
}

export type Tone = "ok" | "warn" | "alert";

type BeforeAfter = {
	label: string;
	before: number;
	after: number | null;
	tone?: Tone;
};

type Stat = {
	label: string;
	value: number;
	detail?: string;
	tone?: Tone;
};

type Detection = {
	test: string;
	technique: { id: string; name: string };
	rule: number;
	level: number;
	result: string;
	tone: Tone;
};

type SecurityItem = {
	title: string;
	body: string;
	note?: string;
};

type Writeup = {
	title: string;
	paragraphs: string[];
};

type RoadmapItem = {
	title: string;
	status: "planlagt" | "på pause";
};

export const soc = {
	title: "home-soc",
	summary:
		"Et self-hosted Security Operations Center bygget på Wazuh (open source SIEM/XDR). Det overvåger tre maskiner centralt, opdager mistænkelig adfærd med Sysmon og scanner for sårbar software. Hele SOC'et er kun tilgængeligt via et privat Tailscale-netværk – intet SOC-panel eller agent-port er exposed mod internettet.",
	stack: [
		"wazuh 4.14",
		"docker",
		"sysmon",
		"tailscale",
		"wireguard",
		"ubuntu 24.04",
		"ufw",
		"opensearch ism",
	],
};

export const beforeAfter: BeforeAfter[] = [
	{ label: "sårbarheder", before: 3408, after: null },
	{ label: "critical-sårbarheder", before: 125, after: null, tone: "alert" },
];

export const stats: Stat[] = [
	{ label: "overvågede maskiner", value: 3, detail: "1 linux · 2 windows" },
	{ label: "verificerede detections", value: 1, detail: "mitre att&ck" },
	{ label: "false positives analyseret", value: 1 },
	{ label: "exposed SOC-porte", value: 0, tone: "ok" },
];

export const detections: Detection[] = [
	{
		test: "Persistence via `reg add` i `HKCU\\...\\CurrentVersion\\Run`",
		technique: { id: "T1547.001", name: "Registry Run Keys" },
		rule: 92302,
		level: 6,
		result: "detected < 1 min",
		tone: "ok",
	},
];

export const security: SecurityItem[] = [
	{
		title: "zero public exposure",
		body: "Alle Wazuh-porte er bundet til Tailscale-IP'en. UFW kører default deny og tillader kun trafik på `tailscale0`.",
	},
	{
		title: "docker omgår ufw",
		body: "Docker skriver sine egne iptables-regler, så publicerede porte springer UFW over. Portene bindes derfor eksplicit i stedet for at stole på firewallen – en fejl jeg selv opdagede og rettede under opsætningen.",
		note: "found & fixed",
	},
	{
		title: "key-only ssh",
		body: "Ingen passwords, intet root-login og én nøgle pr. enhed.",
	},
	{
		title: "ingen default passwords",
		body: "Alle Wazuhs default passwords er skiftet ud.",
	},
	{
		title: "krypteret agent-trafik",
		body: "Agent-trafikken er AES-krypteret, og kun registrerede agenter accepteres.",
	},
	{
		title: "data-retention",
		body: "En OpenSearch ISM-policy sletter automatisk alerts efter 90 dage.",
	},
];

export const writeups: Writeup[] = [
	{
		title: "3.408 sårbarheder – men ikke 3.408 problemer",
		paragraphs: [
			"Den første sårbarhedsscanning gav 3.408 fund, heraf 125 critical. Tallet ser voldsomt ud, men i sig selv siger det meget lidt om, hvor meget arbejde der reelt ligger.",
			"97 % af serverens fund kom fra to Linux-kernepakker. Den gamle kerne lå tilbage efter en opdatering og gav identiske fund med den nye. Gruppering efter kilde i stedet for efter CVE viste, hvilke få handlinger der fjernede flest.",
			"De resterende kernefund er triageret. Mange er markeret “not affected” eller “deferred” af Ubuntu eller kræver lokal adgang for at kunne udnyttes. De er accepteret og dokumenteret som risiko i stedet for at blive jagtet én for én.",
		],
	},
	{
		title: "første detection",
		paragraphs: [
			"En kontrolleret test af persistence via registry run keys (`T1547.001`): en værdi blev tilføjet under `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run` med `reg add` – samme metode som malware bruger til at starte ved login.",
			"Sysmon fangede `reg.exe`'s ændring af nøglen, og Wazuh alarmerede med regel `92302` inden for et minut.",
		],
	},
	{
		title: "når sikkerhedsværktøjet ligner en angriber",
		paragraphs: [
			"Efter en agent-genstart udløste Wazuhs egen konfigurationsscanning (SCA) Sysmon-alerts som “Discovery activity executed” og “SecEdit.exe launched by powershell.exe”.",
			"Detection-regler kan ikke se forskel på en angribers rekognoscering og dit eget værktøj. Alerts'ne var korrekte efter reglens logik og alligevel ikke en hændelse – og netop derfor skal regler tunes til miljøet og ikke bare slås til.",
		],
	},
];

export const roadmap: RoadmapItem[] = [
	{
		title: "atomic red team-tests af flere att&ck-teknikker",
		status: "planlagt",
	},
	{ title: "tuning af false positives", status: "planlagt" },
	{ title: "crowdsec", status: "planlagt" },
	{ title: "honeypot", status: "på pause" },
];

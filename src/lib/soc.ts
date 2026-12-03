import { plainText } from "./rich-text";
import type { Annotation, SectionMeta, Status, Step, Tone } from "./write-up";

export const SEVERITIES = ["critical", "high", "medium", "low"] as const;

export type Severity = (typeof SEVERITIES)[number];

export type Comparison = {
	label: string;
	severities: Severity[];
	tone?: Tone;
};

type Stat = {
	label: string;
	value: number | string;
	detail?: string;
	tone?: Tone;
};

type Detection = {
	test: string;
	technique: { id: string; name: string };
	rule: number;
	level: number;
	result: string;
	status: Status;
};

type Card = {
	title: string;
	body: string;
	status?: Status;
};

type Fact = {
	label: string;
	value: string;
};

type Fix = {
	problem: string;
	found: string;
	fix: string;
};

type Case = {
	title: string;
	steps: Step[];
};

type RoadmapItem = {
	title: string;
	status: Status;
};

type Hint = {
	title: string;
	body: string;
};

const lede =
	"Mit eget [[soc|SOC]], self-hosted på [[wazuh|Wazuh]] (open source [[siem|SIEM]]/XDR). Det overvåger fire maskiner – to Linux-servere og to Windows-[[endpoint|endpoints]] – fanger mistænkelig adfærd med [[sysmon|Sysmon]] og scanner for sårbar software. Det hele ligger bag et privat [[tailscale|Tailscale]]-netværk, så der er 0 offentligt exposed SOC-porte.";

export const soc = {
	title: "home-soc",
	summary: plainText(lede),
	lede,
	stack: [
		"wazuh 4.14.11",
		"docker",
		"sysmon 15.22",
		"tailscale",
		"ubuntu 24.04",
		"ufw",
		"opensearch ism",
		"python",
		"ed25519",
		"cloudflare waf",
		"vercel blob",
	],
};

export const sections = {
	overview: { title: "overblik" },
	architecture: {
		title: "arkitektur",
		explain: {
			what: "Sådan hænger mine maskiner sammen.",
			why: "Et SOC samler data fra alle mine maskiner ét sted. Så må den samling ikke selv være et nemt mål.",
			how: "Én server med [[wazuh|Wazuh]] og to Windows-[[endpoint|endpoints]], alle i et privat [[vpn|VPN]]-netværk. Intet af SOC'et ligger åbent på internettet.",
		},
	},
	security: {
		title: "sikkerhedsdesign",
		explain: {
			what: "Det, jeg har gjort for at beskytte selve SOC'et og holde dets [[exposure]] nede.",
			why: "Kommer en angriber ind i SOC'et, kan de se alt, jeg overvåger, og måske slette deres spor.",
			how: "[[firewall|Firewall]] med default deny, privat netværk, nøgle-login og [[hardening]] af Wazuh.",
		},
	},
	live: {
		title: "live fra mit SOC",
		explain: {
			what: "Rigtige tal fra mit SOC, som serveren selv sender hertil med faste intervaller.",
			why: "Det er nemt at skrive om et SOC. Her kan man se, at det faktisk kører.",
			how: "Kun samlede tal, forsinket mindst en time og [[signature|signeret]] på serveren. Info-ikonerne forklarer, hvad tallene betyder.",
		},
	},
	numbers: {
		title: "sårbarheder i tal",
		explain: {
			what: "Kendte [[vulnerability|sårbarheder]] i den software, der er installeret på mine maskiner.",
			why: "Sårbar software er en af de nemmeste veje ind for en angriber.",
			how: "Wazuh scanner for [[cve|CVE'er]] og sorterer dem efter [[severity]]. Jeg målte en baseline, [[patching|patchede]] serveren og målte igen.",
		},
	},
	detections: {
		title: "detections",
		explain: {
			what: "Tests af, om SOC'et faktisk opdager et angreb.",
			why: "En regel, jeg ikke har testet, ved jeg ikke, om virker.",
			how: "Jeg udfører selv en kendt [[mitre|MITRE ATT&CK]]-teknik på en af mine maskiner og tjekker, om der kommer en [[alert]].",
		},
	},
	tuning: {
		title: "tuning-case",
		explain: {
			what: "En regel, der larmede uden grund, og hvordan jeg fandt ud af hvorfor.",
			why: "For mange [[false-positive|false positives]] drukner de alerts, der faktisk betyder noget.",
			how: "[[triage|Triage]] i trin: observation, hypotese og bevis. Først derefter en smal undtagelse, og til sidst tjekker jeg, at den virker.",
		},
	},
	pipeline: {
		title: "live-data-pipeline",
		explain: {
			what: "Sådan kommer tallene i live-sektionen fra SOC'et til den her side.",
			why: "Kunne hjemmesiden forbinde til SOC'et, ville den være en vej ind.",
			how: "Hjemmesiden spørger aldrig SOC'et om noget. SOC'et laver [[push]] af signerede tal, udgående og med faste intervaller. Der er ingen indgående forbindelse til serveren, og jeg har ikke åbnet nogen port til det.",
		},
	},
	ai: {
		title: "ai-assisteret triage",
		explain: {
			what: "Jeg bruger Claude til at hjælpe med at lede i mine alerts, men med så lidt adgang som overhovedet muligt.",
			why: "Alert-data indeholder tekst, en angriber kan styre, fx kommandolinjer og filnavne. En AI, der både læser den og kan skrive i SOC'et, kunne via [[prompt-injection|prompt injection]] blive bedt om at skjule et angreb, fx med en level 0-regel.",
			how: "[[least-privilege|Least privilege]]: en låst SSH-nøgle, read-only brugere og ingen nye porte. AI'en analyserer, og et menneske beslutter ([[human-in-the-loop]]).",
		},
	},
	fixed: {
		title: "fundet og rettet",
		explain: {
			what: "Fejl, jeg selv fandt under opsætningen.",
			why: "Det er her, jeg har lært mest. En af fejlene gjorde dashboardet tilgængeligt på internettet i en kort periode.",
			how: "Hvert punkt kan foldes ud: hvordan jeg opdagede problemet, og hvad jeg gjorde ved det.",
		},
	},
	limitations: {
		title: "begrænsninger og accepteret risiko",
		explain: {
			what: "Det, der ikke er på plads endnu.",
			why: "Det er bedre at kende sine svagheder end at lade, som om de ikke er der.",
			how: "Hver begrænsning er enten planlagt eller bevidst accepteret.",
		},
	},
	roadmap: {
		title: "roadmap",
		explain: {
			what: "Det, jeg vil lave næste gang.",
			why: "Et SOC bliver aldrig færdigt.",
			how: "Planlagt arbejde. Intet af det er lavet endnu.",
		},
	},
} satisfies Record<string, SectionMeta>;

export type SectionId = keyof typeof sections;

export const minute = {
	title: "soc på 60 sekunder",
	steps: [
		{
			id: "collect",
			title: "indsamle",
			body: "En [[agent]] på hver maskine sender logs til min server. På Windows giver Sysmon ekstra detaljer om processer, filer og registry.",
		},
		{
			id: "detect",
			title: "opdage",
			body: "Wazuh holder hver log op mod regler. Når noget matcher, bliver det en [[alert]] med et [[level|niveau]] og tit en [[mitre|MITRE ATT&CK]]-teknik.",
		},
		{
			id: "respond",
			title: "reagere",
			body: "Jeg laver [[triage]] på alerts. Er noget både harmløst og støjende, laver jeg [[tuning]] af reglen, men smalt.",
		},
		{
			id: "improve",
			title: "forbedre",
			body: "Wazuh scanner også for [[vulnerability|sårbarheder]]. Jeg [[patching|patcher]] og laver [[hardening]], så der bliver færre huller.",
		},
	],
} as const;

export const security: Card[] = [
	{
		title: "zero public exposure",
		body: "Alle Wazuh-porte er bundet til Tailscale-IP'en eller localhost. Dashboard (`443`), agent-porte (`1514`/`1515`) og Wazuh API (`55000`) ligger på Tailscale. Indexeren (`9200`) ligger på `127.0.0.1` og kan kun nås fra serveren selv. Den eneste offentlige port er Tailscales [[wireguard|WireGuard]]-port (`41641/udp`), som kun svarer godkendte enheder.",
	},
	{
		title: "docker omgår ufw",
		body: "Dashboardet kunne kortvarigt nås på den offentlige IP. Det fandt jeg ved at teste begge IP'er. Én Docker-port var ikke bundet til Tailscale, og Docker omgår UFW. Nu er alle porte bundet eksplicit, og stakken er udrullet igen.",
		status: "fundet og rettet",
	},
	{
		title: "ssh kun via tailscale",
		body: "Kun nøgle-login, ingen root-login og én nøgle pr. enhed. sshd lytter teknisk på alle interfaces, men [[ufw|UFW]] kører `default deny (incoming)` og tillader kun trafik på `tailscale0`. Så SSH kan kun nås via Tailscale.",
	},
	{
		title: "hardening af wazuh",
		body: "Default passwords for Wazuhs interne brugere er skiftet. Hele stakken og alle agenter kører `4.14.11`. Linux-agenten er låst med `apt-mark hold`, og Windows-agenter installeres altid med den versionsspecifikke MSI, der matcher managerens version. Så bliver en agent aldrig nyere end manageren.",
	},
	{
		title: "central sysmon-config",
		body: "Sysmon `v15.22` med SwiftOnSecurity-config. Indsamlingen af Sysmon-loggen styres centralt fra manageren via en delt `agent.conf`, så nye Windows-agenter får den automatisk.",
	},
	{
		title: "data-retention",
		body: "En OpenSearch ISM-policy sletter alerts og arkiver automatisk efter 90 dage.",
	},
];

export const ops: string[] = [
	"indexerens Java-heap hævet fra 1 GB til 4 GB",
	"`number_of_replicas: 0` – replicas kan aldrig placeres på en single-node",
	"dashboardets opstartstjek slået fra for hurtigere indlæsning",
];

export const architecture = {
	title: "home-soc arkitektur",
	description:
		"Et privat Tailscale-netværk indeholder serveren soc-01, der kører Wazuh manager, indexer og dashboard og selv har en Wazuh-agent. Indexeren kan kun nås fra serveren selv. Netværket indeholder også to Windows-endpoints, desktop og laptop, der hver kører Wazuh-agent og Sysmon og sender events til manageren over Tailscale, og honeypot-serveren, hvis Wazuh-agent også sender events over Tailscale. Fra internettet er der ingen exposed SOC-porte. Den eneste offentlige port på SOC-maskinerne er Tailscales WireGuard-port. Honeypot-serveren er det eneste, der med vilje er åbent mod internettet, på port 22 og 23, og den er isoleret.",
	width: 400,
	height: 560,
	internet: "internet",
	exposure: "ingen exposed SOC-porte",
	publicPort: "kun wireguard · 41641/udp",
	network: "tailscale-netværk",
	networkNote: "wireguard · privat",
	server: {
		name: "soc-01",
		platform: "ubuntu 24.04 · docker",
		notes: [
			"indexer kun på localhost · egen wazuh-agent",
			"ufw default deny · kun tailscale0",
		],
		services: ["manager", "indexer", "dashboard"],
	},
	endpoints: [
		{ name: "desktop", os: "windows", agent: "wazuh-agent + sysmon" },
		{ name: "laptop", os: "windows", agent: "wazuh-agent + sysmon" },
	],
	flow: "events · wireguard",
	honeypot: {
		name: "honeypot",
		link: "egen side →",
		note: "cowrie · bevidst åben · isoleret",
		port: "port 22/23",
		portNote: "bevidst åben",
		events: "agent-events via tailscale",
	},
	caption:
		"Alt kører inde i tailnettet. Endpoints og honeypotten sender events til manageren, og dashboardet kan kun nås via Tailscale. Honeypotten er det eneste, der med vilje er åbent mod internettet.",
	annotations: [
		{
			id: "internet",
			title: "internettet",
			body: "Fra internettet er der 0 offentligt exposed SOC-porte. Den eneste offentlige port på SOC-maskinerne er Tailscales [[wireguard|WireGuard]]-port (`41641/udp`), og den svarer kun godkendte enheder. Honeypotten er undtagelsen: dens port 22/23 er åbne med vilje.",
			marker: [266, 10],
			box: [140, 4, 120, 40],
		},
		{
			id: "tailnet",
			title: "privat netværk",
			body: "Alt kører i et [[tailscale|Tailscale]]-netværk. Dashboard (`443`), agent-porte (`1514`/`1515`) og Wazuh API (`55000`) er bundet til serverens Tailscale-IP.",
			marker: [388, 96],
			box: [8, 96, 384, 456],
		},
		{
			id: "server",
			title: "soc-01",
			body: "Ubuntu-serveren, der kører Wazuh i Docker. [[ufw|UFW]] kører `default deny` og tillader kun trafik på `tailscale0`. SSH kræver nøgle og kan kun nås via Tailscale.",
			marker: [382, 140],
			box: [18, 134, 364, 150],
		},
		{
			id: "indexer",
			title: "indexer",
			body: "Her ligger alle alerts. Indexeren (`9200`) er bundet til `127.0.0.1` og kan kun nås fra serveren selv, ikke engang fra Tailscale-netværket.",
			marker: [246, 214],
			box: [152, 212, 96, 56],
		},
		{
			id: "endpoints",
			title: "endpoints",
			body: "Desktop og laptop kører en Wazuh-[[agent]] og Sysmon og sender events til manageren gennem Tailscale.",
			marker: [382, 372],
			box: [18, 368, 364, 64],
		},
		{
			id: "honeypot",
			title: "honeypot",
			body: "En separat, isoleret server med [[cowrie|Cowrie]] på port 22 og 23 – det eneste, der med vilje er åbent mod internettet. Dens Wazuh-agent sender events til manageren over Tailscale, men containeren, angriberne lander i, kan ikke nå ud. Den har sin egen side.",
			marker: [382, 470],
			box: [18, 470, 364, 64],
		},
	] satisfies Annotation[],
	honeypotLink: {
		text: "Honeypotten sender sine events ind i SOC'et via sin egen Wazuh-agent over Tailscale.",
		href: "/honeypot",
		label: "til honeypotten",
	},
};

export const live = {
	tacticsNote:
		"Command and Control og Lateral Movement var domineret af kendte, harmløse kilder (PowerShell policy-test og .NET NGEN), som nu er tunet væk. Tallene falder, efterhånden som de gamle alerts glider ud af 7-dagesvinduet.",
	tacticsLink: { href: "#lateral-movement", label: "se triage-casen" },
	honeypotNote: {
		text: "Honeypotten har sin egen side, og dens trafik tæller ikke med her.",
		href: "/honeypot",
		label: "se honeypotten",
	},
	footer:
		"Aggregerede tal, forsinket mindst 1 time. Signeret med Ed25519 på SOC-serveren og verificeret her før visning. Hjemmesiden har ingen forbindelse ind til SOC'et.",
	updated: "opdateret",
	unavailable: "Live-data ikke tilgængelig",
	stale: "data forsinket",
	weekLabel: "uge over uge",
	hourlyRange: { start: "−25 t", end: "−1 t" },
	dailyBars: { total: "alerts", part: "høje" },
	techniques: "forskellige MITRE-teknikker set",
	noTactics: "ingen taktikker observeret",
	periods: { h24: "24 t", d7: "7 d" },
	levels: { low: "lav", medium: "mellem", high: "høj" },
	platforms: {
		windows: "windows",
		linux: "linux",
		macos: "macos",
		other: "andet",
	},
	agentsOf: "af",
	agentsOnline: "agenter online",
	versionsSame: "wazuh-versioner ens",
	versionsDiffer: "wazuh-versioner forskellige",
	categories: [
		{ key: "auth_failed", label: "fejlede logins" },
		{ key: "fim", label: "FIM-ændringer" },
		{ key: "sysmon", label: "Sysmon-alerts" },
	] as const,
	hints: {
		agents: {
			title: "agenter",
			body: "Wazuh-agenter, der er forbundet og sender data lige nu, ud af alle registrerede. Jeg overvåger 4 maskiner i alt, inklusive honeypot-serveren. Agent-tallet er aktuelt og ikke forsinket.",
		},
		alerts: {
			title: "alerts",
			body: "Lav er regel-niveau 3–6, mellem er 7–11, og høj er 12 og derover. Tidsvinduet slutter 1 time før eksporten kørte. Det er bevidst, så siden ikke kan bruges til at se i realtid, om et angreb bliver opdaget.",
		},
		hourly: {
			title: "alerts pr. time · 24 t",
			body: "Antal alerts i hver af de seneste 24 timer, ældste først. Også her slutter vinduet 1 time før eksporten.",
		},
		daily: {
			title: "alerts pr. dag · 30 d",
			body: "Hver søjle er én dag. Den røde del er høje alerts (niveau 12+). „Uge over uge“ sammenligner de seneste 7 dage med de 7 dage før.",
		},
		tactics: {
			title: "mitre-taktikker · 7 d",
			body: "Hvilke faser af et angreb de seneste 7 dages alerts peger på ifølge MITRE ATT&CK, og hvor stor en andel hver fase udgør. En alert kan være en false positive, så tallet er ikke det samme som antal angreb.",
		},
		categories: {
			title: "kategorier · 24 t",
			body: "Fejlede logins, ændringer fanget af File Integrity Monitoring (FIM) og alerts fra Sysmon de seneste 24 timer, forsinket 1 time.",
		},
		vulnerabilities: {
			title: "sårbarheder",
			body: "Kendte sårbarheder i installeret software på alle overvågede maskiner, fordelt på severity. Kun samlede tal, aldrig pr. maskine. Tallet er aktuelt.",
		},
	} satisfies Record<string, Hint>,
};

export const vulnerabilities = {
	baseline: {
		critical: 125,
		high: 1087,
		medium: 1476,
		low: 42,
	} satisfies Record<Severity, number>,
	unscored: 678,
	baselineNote:
		"Baseline er målt 1. december 2026 før patching og dækker kun soc-01 og desktop: 3.408 fund i alt, heraf 678 uden score. „Nu“ er live-tal fra alle fire maskiner.",
	caveat:
		"Laptoppen og honeypot-serveren var ikke med i baseline, så „nu“-tallet dækker to maskiner mere. Det reelle fald er derfor større.",
	comparisons: [
		{ label: "critical", severities: ["critical"], tone: "alert" },
		{
			label: "fund med score",
			severities: ["critical", "high", "medium", "low"],
		},
	] satisfies Comparison[],
	split: {
		title: "kan rettes vs. accepteret risiko",
		actionable: "kan rettes",
		noFix: "accepteret risiko",
		noFixDetail: "ingen rettelse fra leverandøren",
		bySeverity: "kan rettes pr. severity",
		trend: "kan rettes pr. dag",
		hint: {
			title: "kan rettes vs. accepteret risiko",
			body: "„Kan rettes“ er fund, hvor leverandøren har udgivet en rettelse, så jeg kan gøre noget ved dem. „Accepteret risiko“ er fund uden rettelse fra leverandøren, fx kernefund, Canonical endnu ikke har rettet. Dem holder jeg øje med og genvurderer, når rettelserne kommer.",
		},
	},
	staticNote: "Statiske tal pr. 2. dec. 2026. Live-tallene står ovenfor.",
	baselineLabel: "baseline → nu",
	history: {
		title: "udvikling pr. dag",
		empty:
			"Historikken bygges op én dag ad gangen. Grafen dukker op, når der er mindst to dage.",
		note: "Grafen er bygget af de daglige, signerede snapshots: hvert punkt kommer fra en push, der har bestået signaturtjek og skemavalidering. Selve historikfilen er ikke signeret samlet.",
	},
	writeup: {
		title: "3.408 fund – men ikke 3.408 problemer",
		paragraphs: [
			"Min første baseline gav 3.408 fund på soc-01 og desktop, heraf 125 critical. Det lyder voldsomt. Men tallet alene siger ikke ret meget om, hvor meget arbejde der faktisk ligger.",
			"Jeg grupperede fundene pr. pakke i stedet for pr. [[cve|CVE]], og så blev det tydeligt: 97 % af serverens fund kom fra to kernepakker. Den gamle kerne lå tilbage efter en opdatering og gav præcis de samme fund som den nye. Jeg fjernede den ubrugte kerne.",
			"På desktop kom størstedelen af fundene fra en gammel Python 3.10-installation, og nogle af critical-fundene kom fra forældede ASP.NET Core-runtimes. Desktop er siden patchet – se casen nedenfor.",
			"Kernen, serveren kører nu (`6.8.0-151`), er den nyeste, der findes – men Wazuh flagger stadig kernefund på den. 768 af serverens 769 fund kommer fra Linux-kernen, og alle har status „Package default status“: Canonical har ikke udgivet en rettelse endnu, så en patch kan ikke fjerne dem. Dem har jeg klassificeret som accepteret risiko.",
		],
	} satisfies Step,
};

export const vulnTimeline = {
	label: "tidslinje for sårbarheder",
	linkLabel: "til casen",
	items: [
		{
			when: "1. dec.",
			status: "3.408 fund",
			body: "Baseline med 125 critical. To kernepakker gav dobbelte fund, fordi den gamle kerne lå tilbage.",
		},
		{
			when: "1. dec. aften",
			status: "~1.000+ fund",
			body: "Den gamle kerne er fjernet, og serveren er patchet.",
		},
		{
			when: "2. dec.",
			status: "desktop 43 → 8",
			body: "soc-01 har 0 fund, der kan rettes, og hele stakken kører `4.14.11`.",
			href: "#vulnerability-management",
		},
		{
			when: "nu",
			status: "live",
			body: "Live-tallene og den daglige historik herunder fortsætter tidslinjen.",
			live: true,
		},
	],
};

export const vulnCase = {
	id: "vulnerability-management",
	title: "fra 1.000+ fund til det, der kræver handling",
	status: "verificeret" as const satisfies Status,
	resultsLabel: "resultat",
	results: [
		{
			label: "desktop",
			before: "43",
			after: "8",
			note: "alle false positives",
		},
		{ label: "soc-01, fund der kan rettes", before: "1", after: "0" },
		{
			label: "wazuh-versioner",
			before: "4.14.6 / 4.14.11",
			after: "4.14.11",
			note: "ens overalt",
		},
	],
	stepsLabel: "casen trin for trin",
	steps: [
		{
			title: "problem",
			paragraphs: [
				"Min vulnerability-inventory var vokset til over 1.000 fund. Så var den svær at bruge til noget. Målet var at nå ned til kun de fund, der kræver handling.",
			],
		},
		{
			title: "analyse",
			paragraphs: [
				"Jeg trak hele inventory'en ud med OpenSearch-aggregeringer og grupperede den efter agent, pakke, [[severity]] og detektionsbetingelse.",
				"768 af 769 fund på serveren kom fra én pakke: Linux-kernen. Alle havde status „Package default status“, altså ingen rettelse fra leverandøren. En patch kunne derfor ikke fjerne dem.",
				"På desktop fandt jeg ud af, hvad der reelt var sårbart, og hvad der var [[false-positive|false positives]].",
			],
		},
		{
			title: "handling · desktop",
			paragraphs: [
				"En glemt global pnpm-installation (26 fund) er fjernet, og pnpm er opdateret. En forældet JDK 21 er opdateret, og en ubrugt Java 8 er fjernet.",
				"En forældet WinSCP (Terrapin og PuTTY-nøglelæk) er afinstalleret, en overflødig Python-installation er fjernet, og Chrome er opdateret.",
				"De 8 fund, der er tilbage, er dokumenterede false positives. Steam rapporterer en installer-version, der aldrig ændrer sig, og den matcher CVE'er fra 2015–2021.",
			],
		},
		{
			title: "handling · soc-01",
			paragraphs: [
				"Undervejs fandt jeg et versionsproblem: Windows-agenten kørte `4.14.11`, men manageren kørte `4.14.6`. En agent, der er nyere end manageren, understøtter Wazuh ikke. Docker-stakken var låst til et image-tag, mens agenten var installeret med den nyeste MSI fra Wazuhs side.",
				"Jeg opgraderede hele stakken fra `4.14.6` til `4.14.11` efter en plan i faser, uden nedetid og uden datatab. Først en fuld backup af konfiguration, certifikater, egne detection-regler og API-konfiguration.",
				"Mine lokale ændringer – binding kun på VPN og localhost og egne credentials – blev bevaret i stedet for at blive overskrevet af standardfilerne. Jeg sammenlignede konfigurationen med den nye version før udskiftningen og genererede bevidst ikke nye certifikater. Det var unødvendigt og risikabelt.",
				"Linux-agenten blev opgraderet efter manageren og låst med `apt-mark hold`, så en almindelig systemopdatering ikke kan skabe versionsforskelle igen.",
			],
		},
		{
			title: "verifikation",
			paragraphs: [
				"Efter opgraderingen tjekkede jeg port-bindinger, indexer-shards, alert-flow, agent-forbindelser, og at mine egne tuning-regler var bevaret.",
				"Inventory'en blev ikke opdateret bagefter. Modul-logs og containerens I/O-statistik viste, at den nye version hentede et fuldt CVE-feed på ca. 1,4 GB. Jeg valgte at vente i stedet for at genstarte, så processen ikke skulle starte forfra.",
			],
		},
		{
			title: "resultat",
			paragraphs: [
				"Desktop gik fra 43 til 8 fund (−81 %), og de 8 er false positives. Serveren har 0 fund, der kan rettes, og hele stakken kører `4.14.11`.",
				"Et dashboard-filter skjuler fund uden rettelse fra leverandøren, så inventory'en kun viser det, der kræver handling.",
			],
		},
	] satisfies Step[],
	risk: {
		title: "accepteret risiko",
		body: "Kernefundene forsvinder ikke som risiko, bare fordi filteret skjuler dem. Langt de fleste kræver lokal adgang, og serveren kan kun nås via Tailscale med nøglebaseret SSH. Derfor accepterer jeg dem og genvurderer, når Canonical udgiver rettelser.",
	},
	skillsLabel: "kompetencer",
	skills: [
		"Wazuh (SIEM/XDR)",
		"vulnerability management og prioritering",
		"OpenSearch-queries",
		"Docker Compose-drift",
		"Linux-administration (Ubuntu, apt, systemd)",
		"Windows-software-hygiejne",
		"change management med backup og rollback-plan",
		"fejlsøgning ud fra logs",
	],
};

export const stats: Stat[] = [
	{ label: "overvågede maskiner", value: 4, detail: "2 linux · 2 windows" },
	{ label: "verificerede detections", value: 1, detail: "mitre att&ck" },
	{ label: "false positives analyseret", value: 4 },
	{ label: "custom tuning-regler", value: 4, detail: "100100–100103" },
	{ label: "reelle fund rettet ved roden", value: 1, detail: "supply-chain" },
	{ label: "offentligt exposed SOC-porte", value: 0, tone: "ok" },
	{ label: "wazuh overalt", value: "4.14.11", detail: "0 versionsforskelle" },
	{
		label: "fund på desktop",
		value: "43 → 8",
		detail: "−81 % · 8 false positives",
	},
	{ label: "fund på soc-01, der kan rettes", value: 0, tone: "ok" },
];

export const detections: Detection[] = [
	{
		test: "`reg add` i `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run` på laptoppen",
		technique: { id: "T1547.001", name: "Registry Run Keys" },
		rule: 92302,
		level: 6,
		result: "opdaget på under 1 min",
		status: "verificeret",
	},
];

export const detectionNote =
	"Jeg lavede en kontrolleret test af persistence via registry run keys. Med `reg add` lagde jeg en værdi i Run-nøglen på laptoppen, og Wazuh lavede en alert på regel `92302` ([[level|niveau]] 6) på under et minut. Persistence er [[tactic|taktikken]], og Registry Run Keys er teknikken.";

export const tuning = {
	title: "niveau 15 uden risiko",
	rule: "92213",
	technique: "T1105",
	ruleName: "Executable file dropped in folder commonly used by malware",
	status: "verificeret" as const satisfies Status,
	stepsLabel: "triagen trin for trin",
	relatedLabel: "flere cases",
	facts: [
		{ label: "niveau", value: "15" },
		{ label: "alerts på under et døgn", value: "866" },
		{ label: "før tuning", value: "2/min" },
		{ label: "efter deploy", value: "0" },
	] satisfies Fact[],
	steps: [
		{
			title: "observation",
			paragraphs: [
				"Jeg eksporterede alle alerts på niveau 12 og derover og grupperede dem efter regel og tid. Én regel stak helt af: `92213` fyrede 866 gange på under et døgn, to gange i minuttet.",
				"Næsten alle var filer med navnet `__PSScriptPolicyTest_*.ps1` i `%TEMP%`. Det var også grunden til, at Command and Control var den største MITRE-taktik i min live-statistik.",
			],
		},
		{
			title: "hypotese",
			paragraphs: [
				"Den fil laver PowerShell selv, hver gang den starter, for at teste execution policy, og sletter den igen med det samme. Tidsmønsteret viste, at en 32-bit PowerShell startede præcis hvert 30. sekund. Noget kørte altså PowerShell på en timer. Spørgsmålet var hvad, og om det var harmløst.",
			],
		},
		{
			title: "bevis",
			paragraphs: [
				"Sysmon event 1 (process creation) viste forælderprocessen: ASUS Armoury Crate (`asus_framework.exe`). Den poller sine egne processers CPU- og hukommelsesforbrug via `gwmi win32_process`.",
				"Jeg tjekkede binærens [[authenticode|Authenticode]]-signatur. Den er gyldig, udstedt til ASUSTeK og signeret af DigiCert.",
			],
		},
		{
			title: "smal undtagelse",
			paragraphs: [
				"Jeg slog ikke reglen fra. En exe- eller script-fil i `%TEMP%` er præcis den slags, jeg gerne vil se, hvis noget henter en payload ned.",
				"I stedet lavede jeg en custom regel som child af `92213` med niveau `0`. Den matcher kun præcis 32-bit PowerShell-stien og filnavnsmønstret `__PSScriptPolicyTest_xxxxxxxx.xxx.ps1`. Alle andre exe- og script-filer i Temp giver stadig niveau 15. Konfigurationen blev valideret med `wazuh-analysisd -t` før deploy.",
				"Begrænsningen er, at Sysmons fil-events ikke har forælderprocessen med, så undtagelsen kan ikke låses til ASUS alene. Det accepterer jeg, fordi selve policy-testfilen altid er harmløs. Ondsindet PowerShell fanges af andre regler, som ser på kommandolinjen og processen.",
			],
		},
		{
			title: "verifikation",
			paragraphs: [
				"0 hits efter deploy, hvor der før var 2 i minuttet. Løst og verificeret.",
			],
		},
	] satisfies Step[],
	lesson:
		"En høj severity er ikke det samme som en høj risiko. Tun kun det, der er både harmløst og støjende, og gør det smalt og begrundet.",
	related: [
		{
			title: "når sikkerhedsværktøjet ligner en angriber",
			steps: [
				{
					title: "observation",
					paragraphs: [
						"Efter en genstart af agenten fik jeg Sysmon-alerts som „Discovery activity executed“ (`92031`) og „SecEdit.exe launched by powershell.exe“ (`92066`).",
					],
				},
				{
					title: "årsag",
					paragraphs: [
						"Det var Wazuhs egen konfigurationsscanning ([[sca|SCA]]), der kørte, fordi agenten bruger 32-bit PowerShell og SecEdit.",
						"Reglerne kan ikke se forskel på en angribers rekognoscering og mit eget værktøj. Det er netop derfor, de skal tunes.",
					],
				},
			],
		},
		{
			title: "supply-chain-fund i mit eget udviklingsmiljø",
			steps: [
				{
					title: "observation",
					paragraphs: [
						"Regel `92213` fangede `bun.exe`, der gang på gang pakkede `ccstatusline.exe` ud i `%TEMP%`.",
					],
				},
				{
					title: "årsag",
					paragraphs: [
						"Min Claude Code-statusline kørte `bunx ccstatusline@latest`. Det henter og kører den nyeste version fra npm ved hver opdatering, uden versionslås.",
						"Det er en reel [[supply-chain|supply-chain]]-risiko: bliver pakken kompromitteret, kører den ondsindede version automatisk på min maskine.",
					],
				},
				{
					title: "handling",
					paragraphs: [
						"Jeg fjernede årsagen i stedet for at skjule den. Pakken er installeret fast med `npm install -g ccstatusline@<version>`, og statuslinjen kalder den lokale binær.",
					],
				},
				{
					title: "verifikation",
					paragraphs: [
						"0 alerts efter ændringen. Ikke al støj skal tunes væk. Nogle gange er alerten korrekt, og det er konfigurationen, der skal rettes.",
					],
				},
			],
		},
		{
			title: "harmløst, men bevidst ikke tunet",
			steps: [
				{
					title: "observation",
					paragraphs: [
						"Steams hardware-updater (PyInstaller, der pakker DLL'er ud i `%TEMP%\\_MEI…`), Edges komponent-opdatering og `bun`, der pakker værktøjer ud, giver også regel `92213`.",
					],
				},
				{
					title: "vurdering",
					paragraphs: [
						"De forekommer sjældent og er reelle „exe i Temp“-hændelser. Reglen gør præcis det, den skal.",
					],
				},
				{
					title: "handling",
					paragraphs: [
						"Dem triagerer jeg manuelt i stedet for at undertrykke dem.",
					],
				},
			],
		},
	] satisfies Case[],
};

export const lateral = {
	id: "lateral-movement",
	title: "lateral movement, der ikke var det",
	status: "verificeret" as const satisfies Status,
	intro:
		"Live-statistikken viste flere hundrede „Lateral Movement“-alerts, og det så alarmerende ud. Triagen viste 809 hits over 7 dage, fordelt på to regler.",
	total: 809,
	barLabel: "fordeling af 809 lateral movement-hits over 7 dage",
	segments: [
		{
			id: "ngen",
			label: "`92217` · .NET NGEN",
			count: 549,
			verdict: "tunet",
			body: "„Executable dropped in Windows root folder“ fra .NET NGEN (`mscorsvw.exe`), som kompilerer native images i baggrunden. Tunet med en smal regel.",
		},
		{
			id: "installs",
			label: "`92217` · mine installationer",
			count: 228,
			verdict: "ikke tunet",
			body: "Samme regel fra mine egne softwareinstallationer samme aften (`msiexec`, Windows SDK, GamingServices). Bevidst ikke tunet, fordi installationer er sjældne og vigtige at kunne se.",
		},
		{
			id: "ssh",
			label: "`5715` · ssh-logins",
			count: 32,
			verdict: "ikke tunet",
			body: "„sshd: authentication success“ fra mine egne og Claudes SSH-logins. Ikke tunet, fordi succesfulde logins er audit-data.",
		},
	],
	conclusion:
		"Ingen reel lateral movement. Et skræmmende tal kræver triage, før man drager konklusioner.",
};

export const pipeline = {
	title: "live-data-pipeline",
	description:
		"Dataflow i én retning: soc-01 pusher signerede tal ud gennem Cloudflare WAF til API-routen på Vercel, som gemmer dem i Vercel Blob. Siden læser fra lageret og verificerer signaturen igen. Der er ingen forbindelse den anden vej, fra hjemmesiden til SOC'et.",
	width: 360,
	height: 544,
	steps: [
		{ name: "soc-01", role: "exporter" },
		{ name: "cloudflare waf", role: "foran sitet" },
		{ name: "api-route", role: "next.js på vercel" },
		{ name: "vercel blob", role: "privat lager" },
		{ name: "/soc", role: "denne side" },
	],
	links: [
		"push · udgående · signeret",
		"https post",
		"gem",
		"læs + verificér igen",
	],
	noReturn: "ingen forbindelse den anden vej",
	caption:
		"Data går kun én vej: fra soc-01 til siden. Der er ingen forbindelse den anden vej.",
	annotations: [
		{
			id: "exporter",
			title: "exporter på soc-01",
			body: "Et Python-script, der kører som en systembruger uden login-shell. En [[systemd]]-timer starter det med faste intervaller (det aktuelle interval står under diagrammet). Tallene signeres med [[ed25519|Ed25519]], før de forlader serveren.",
			marker: [266, 24],
			box: [16, 24, 250, 56],
		},
		{
			id: "waf",
			title: "cloudflare waf",
			body: "`/api/soc-stats` tager kun imod serverens IPv4 og IPv6 (/64). Alle andre får 403 fra [[waf|WAF'en]], før de når API-routen.",
			marker: [266, 136],
			box: [16, 136, 250, 56],
		},
		{
			id: "api",
			title: "api-route",
			body: "Tager kun imod `application/json` op til 8 KB. Tjekker signaturen, et strengt allowlist-skema og [[replay|replay]]: data skal være nyere end det gemte og højst 2 timer gamle.",
			marker: [266, 248],
			box: [16, 248, 250, 56],
		},
		{
			id: "blob",
			title: "vercel blob",
			body: "Et privat lager med én envelope: payload og signatur.",
			marker: [266, 360],
			box: [16, 360, 250, 56],
		},
		{
			id: "page",
			title: "/soc",
			body: "Verificerer signaturen igen ved hver læsning, så selv nogen med adgang til lageret ikke kan plante falske tal. Er dataene over 3 timer gamle, står der „data forsinket“.",
			marker: [266, 472],
			box: [16, 472, 250, 56],
		},
		{
			id: "no-return",
			title: "ingen vej tilbage",
			body: "Hjemmesiden spørger aldrig SOC'et om noget. Der er ingen indgående forbindelse til serveren, og der er ikke åbnet nogen port til det.",
			marker: [320, 488],
			box: [306, 40, 40, 428],
		},
	] satisfies Annotation[],
	live: {
		title: "pipeline live",
		hardeningLive: "målt ved hver kørsel · lavere er bedre",
		hardeningStatic: "målt pr. 2. dec. 2026",
		uptime: "oppetid · 7 d",
		uptimeEmpty: "måles",
		pushesToday: "pushes i dag",
		interval: "interval",
		intervals: { 1: "hver time", 2: "hvert 15. min" },
		hint: {
			title: "pipeline live",
			body: "Oppetiden er andelen af forventede pushes (én pr. 15. minut), der faktisk nåede frem de seneste 7 hele dage. Hærdningsscoren måles af serveren selv med `systemd-analyze security` ved hver kørsel.",
		},
	},
	exposure: {
		value: "1.3",
		max: "10",
		verdict: "OK",
		label: "exposure-score",
		note: "Målt med `systemd-analyze security` på exporter-servicen. De fleste standardservices ligger på 9⁠–⁠10.",
	},
	layers: [
		"Read-only OpenSearch-bruger med kun `read` på tre indeks-mønstre: alerts, monitoring og sårbarheder.",
		"TLS til indexeren verificeres mod Wazuhs egen CA. Verificeringen er ikke slået fra.",
		"Payloaden signeres med Ed25519. Den private nøgle ligger kun på serveren og kan kun læses af service-brugeren.",
		"systemd-hardening: `NoNewPrivileges`, `ProtectSystem=strict`, `ProtectHome`, `PrivateTmp`, `PrivateDevices`, kernel-beskyttelser, `SystemCallFilter=@system-service`, tomt capability-sæt og begrænsede address families.",
		"Cloudflare WAF: kun serverens IPv4 og IPv6 (/64). Alle andre får 403.",
		"API-routen tager kun imod `application/json` op til 8 KB.",
		"Signaturen verificeres, og payloaden valideres mod et strengt allowlist-skema: præcise felter, kun heltal inden for grænser og MITRE-taktikker fra en fast liste.",
		"Replay-beskyttelse: data skal være nyere end det, der er gemt, og højst 2 timer gamle.",
		"Signaturen verificeres igen, hver gang siden læser dataene. Selv med adgang til lageret kan ingen plante falske tal.",
	],
	tested:
		"En forfalsket signatur, data uden for skemaet og en gentaget push bliver alle afvist (401/409). WAF-reglen er testet fra en fremmed maskine (403) og fra serveren (push accepteret).",
	minimization: {
		intro:
			"Kun aggregerede tal forlader serveren, og tidsvinduet slutter 1 time før kørslen. Det er bevidst [[minimization|data minimization]].",
		included: [
			"aktive agenter",
			"alerts 24 t og 7 d fordelt på lav/mellem/høj",
			"antal pr. MITRE-taktik over 7 d",
			"sårbarheder pr. severity",
		],
		omitted: [
			"sårbarheder pr. maskine",
			"regel-ID'er for aktuelle alerts",
			"enkelte events",
			"hostnavne og IP'er",
		],
		why: "Det er data, en angriber kunne bruge til rekognoscering – eller til at se, om et igangværende angreb bliver opdaget.",
	},
	fixes: [
		"Cloudflare blokerede Pythons standard-user-agent. Eksporten bruger nu sin egen user-agent.",
		"Apex-domænet redirecter til `www`, og Python følger ikke redirects for POST. Eksporten sender derfor direkte til den endelige adresse.",
		"Den første WAF-regel blokerede min egen server, fordi den forbinder via IPv6, og reglen kun havde IPv4. Det så jeg i Cloudflares firewall-log og rettede det ved at tilføje serverens IPv6-subnet.",
	],
};

export const aiTriage = {
	title: "ai-assisteret triage",
	description:
		"Claude Code på min PC forbinder over Tailscale med en låst SSH-nøgle, der kun kan starte en dispatcher. Dispatcheren tillader to ting: read-only søgning via en Wazuh MCP-server og faste indeks-mønstre, eller at aflevere et forslag til en tuning-regel. Et forslag bliver først deployet, når jeg har godkendt det i et godkendelses-script, der validerer reglen og kan rulle tilbage. Der er ingen vej fra AI'en til deploy uden om mig.",
	width: 420,
	height: 600,
	top: [
		{ name: "claude code", role: "på min pc · ingen admin-nøgle" },
		{ name: "låst ssh-nøgle", role: "restrict,command= · via tailscale" },
		{ name: "dispatcher", role: "faste kommandoer · ingen shell" },
	],
	read: [
		{ name: "read-only søgning", role: "mcp-server · 3 indeks" },
		{ name: "indexer + api", role: "mcp-readonly" },
	],
	write: [
		{ name: "kun forslag", role: "regel-xml" },
		{ name: "min godkendelse", role: "tjek · y/N" },
		{ name: "deploy", role: "validér · rollback" },
	],
	links: {
		top: ["ssh", "kun dispatcher"],
		read: "læs",
		readOnly: "read-only",
		write: "foreslå",
		approve: "kræver mig",
		deploy: "kun ved ja",
	},
	noBypass: "ingen vej uden om mig",
	caption: "Claude kan læse og foreslå. Kun jeg kan godkende og deploye.",
	annotations: [
		{
			id: "claude",
			title: "claude code",
			body: "Kører på min PC. Den fulde admin-nøgle er fjernet fra ssh-agenten, så ingen programmer på PC'en – heller ikke AI-værktøjer – kan logge ind med fuld shell uden passphrase.",
			marker: [368, 24],
			box: [16, 24, 352, 52],
		},
		{
			id: "key",
			title: "låst ssh-nøgle",
			body: "En dedikeret nøgle, låst med `restrict,command=` i `authorized_keys`. Den kan ikke give en shell, kun starte dispatcheren. Alt går over den eksisterende SSH via Tailscale, så der er ingen nye porte.",
			marker: [368, 124],
			box: [16, 124, 352, 52],
		},
		{
			id: "dispatcher",
			title: "dispatcher",
			body: "Tillader kun to ting: at starte en Wazuh [[mcp|MCP]]-server og søgninger mod tre faste indeks-mønstre. MCP-serveren er gbrigandi/mcp-server-wazuh `v0.3.0`, fastlåst med registreret SHA-256.",
			marker: [368, 224],
			box: [16, 224, 352, 52],
		},
		{
			id: "read",
			title: "read-only",
			body: "Både Wazuh API og indexer bruges med read-only-brugere (`mcp-readonly`). Credentials ligger kun på serveren med rettigheden `600` – aldrig på PC'en og aldrig i proceslisten. Indexeren er stadig bundet til localhost.",
			marker: [184, 324],
			box: [16, 324, 168, 152],
		},
		{
			id: "proposal",
			title: "kun forslag",
			body: "Claude kan aflevere et forslag til en tuning-regel. Den kan ikke selv lægge den ind.",
			marker: [368, 324],
			box: [200, 324, 168, 52],
		},
		{
			id: "approval",
			title: "min godkendelse",
			body: "Et godkendelses-script viser reglen, afviser farlige ændringer automatisk og kræver mit y/N. Først derefter bliver den deployet. Tjeklisten står under diagrammet.",
			marker: [368, 424],
			box: [200, 424, 168, 152],
		},
		{
			id: "no-bypass",
			title: "ingen vej uden om mig",
			body: "AI'en kan ikke deploye noget selv. Den analyserer, og et menneske beslutter. Så kan en [[prompt-injection|prompt injection]] i alert-data højst give et dårligt forslag, som jeg skal sige ja til.",
			marker: [388, 576],
			box: [374, 340, 40, 220],
		},
	] satisfies Annotation[],
	checks: {
		title: "godkendelses-scriptet",
		items: [
			"afviser automatisk rule-ID'er uden for det lokale interval",
			"afviser overskrivning af indbyggede regler",
			"afviser includes, decoders og XML-entities",
			"advarer ved level `0` (undertrykkelse)",
			"kræver y/N",
			"validerer med `wazuh-analysisd -t` og ruller tilbage ved fejl",
			"skriver en audit-log",
		],
	},
	practice: {
		title: "i praksis: claudes første regelforslag",
		steps: [
			{
				title: "forslag",
				paragraphs: [
					"Claude foreslog tuning-regler for .NET NGEN (`mscorsvw.exe` skriver native images) og Claude Code-pluginets better-sqlite3-sundhedstjek (node → cmd → node med en præcis, fuldt matchet kommandolinje).",
				],
			},
			{
				title: "afvist",
				paragraphs: [
					"Det første forslag blev delvist afvist, både af mig og af godkendelses-scriptet: et dublet-ID, en dublet af en eksisterende regel og en regel, der ville have skjult supply-chain-fundet med `ccstatusline`.",
				],
			},
			{
				title: "godkendt",
				paragraphs: [
					"Reglerne, der kom igennem, matcher fulde stier og hele kommandolinjer (`^…$`) og fejler sikkert: afviger noget, undertrykkes intet.",
					"Det er netop [[human-in-the-loop]], der virker.",
				],
			},
		] satisfies Step[],
	},
	lesson: {
		title: "lærdom",
		body: "Den færdige [[mcp|MCP]]-server kunne ikke filtrere på tid eller MITRE og returnerede ikke Sysmon-felter. Claude sagde det selv i stedet for at gætte. Derfor fik den adgang til rå, read-only søgninger.",
	},
};

export const fixes: Fix[] = [
	{
		problem:
			"Wazuh-dashboardet var kortvarigt tilgængeligt på den offentlige IP",
		found: "Test af begge IP'er.",
		fix: "Én Docker-port var ikke bundet til Tailscale, fordi Docker omgår UFW. Alle porte er nu bundet eksplicit, og stakken er udrullet igen.",
	},
	{
		problem: "Windows-agenten blev ikke installeret",
		found: "Servicen fandtes ikke efter installationen.",
		fix: "`msiexec /q` fejler lydløst uden administratorrettigheder og kører asynkront. Installationen køres nu som administrator og venter, til den er færdig.",
	},
	{
		problem: "Sysmon-loggen blev læst to gange",
		found: "Advarsel om dubletter i agentloggen.",
		fix: "Konfigurationen fandtes både lokalt og centralt. Den lokale er fjernet.",
	},
	{
		problem: "Langsomt dashboard",
		found: "`tailscale ping` viste, at trafikken gik via relay (DERP).",
		fix: "WireGuard-porten er åbnet for direkte forbindelser. På restriktive netværk falder Tailscale tilbage til relay.",
	},
	{
		problem: "Gammel kerne gav dobbelte sårbarhedsfund",
		found: "Gruppering af fund pr. pakke.",
		fix: "Den ubrugte kerne er fjernet.",
	},
	{
		problem: "WAF-reglen blokerede min egen server",
		found: "Cloudflares firewall-log viste blokering fra serverens IPv6.",
		fix: "Serverens IPv6-subnet er tilføjet til reglen ved siden af IPv4.",
	},
	{
		problem:
			"Dashboardet hang i et loop mellem health check og overview efter en genstart",
		found:
			"`api.log` viste „daemons not ready (restarting)“, selvom `wazuh-control status` viste, at alt kørte.",
		fix: "Genstart efterlod runtime-filer i containeren: en `.restart`-markør fra dashboardets genstartsknap og forældede PID-filer, der fik `wazuh-modulesd` til at fejle. `docker restart` genskaber ikke containeren, så filerne overlevede. Nu genskaber jeg manageren med `docker compose up -d --force-recreate`, så runtime-mappen er ren, mens data og regler ligger sikkert i volumes.",
	},
	{
		problem: "Windows-agenten var nyere end manageren",
		found:
			"Agenten på desktop kørte `4.14.11`, mens manageren kørte `4.14.6`. En agent, der er nyere end manageren, understøtter Wazuh ikke.",
		fix: "Docker-stakken var låst til et bestemt image-tag, mens Windows-agenten var installeret med den nyeste MSI fra Wazuhs side. Jeg opgraderede hele stakken til `4.14.11`, og Windows-agenter installeres nu altid med den MSI, der matcher managerens version. Lærdom: versionsstyring skal gælde alle agenter, ikke kun Linux-agenten.",
	},
	{
		problem: "Terminal-afspilleren på honeypot-siden kræver WebAssembly",
		found:
			"Afspilleren kører sin terminal-emulator som WebAssembly, og sitets CSP tillod det ikke.",
		fix: "CSP lempet minimalt og kun på én route til WebAssembly-afspilleren: `'wasm-unsafe-eval'` gælder kun `/honeypot`, og resten af sitet beholder den strammere CSP. Det tillader kun WebAssembly, ikke `eval` af JavaScript.",
	},
];

export const fixSteps = { found: "opdaget", fix: "løsning" };

export const limitations: Card[] = [
	{
		title: "én server uden backup",
		body: "Hele SOC'et kører på `soc-01`, og der er ingen backup endnu. Konfiguration i git, så jeg kan genopbygge, er planlagt.",
		status: "planlagt",
	},
	{
		title: "tailscale-kontoen er en central nøgle",
		body: "Al adgang til SOC'et går gennem Tailscale. Derfor er kontoen en central nøgle. 2FA er planlagt.",
		status: "planlagt",
	},
	{
		title: "kernefund uden rettelse",
		body: "768 af serverens 769 fund kommer fra Linux-kernen, og Canonical har ikke udgivet rettelser til dem endnu. Langt de fleste kræver lokal adgang, og serveren kan kun nås via Tailscale med nøglebaseret SSH. Jeg genvurderer dem, når rettelserne kommer.",
		status: "accepteret",
	},
	{
		title: "selvsigneret certifikat",
		body: "Dashboardet bruger et selvsigneret certifikat. Det kan kun nås via Tailscale, så det accepterer jeg.",
		status: "accepteret",
	},
];

export const roadmap: RoadmapItem[] = [
	{
		title: "genvurdering af kernefund, når Canonical udgiver rettelser",
		status: "planlagt",
	},
	{
		title: "Atomic Red Team: systematiske tests af flere ATT&CK-teknikker",
		status: "planlagt",
	},
	{ title: "CrowdSec", status: "planlagt" },
];

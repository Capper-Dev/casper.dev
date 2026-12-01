export type Tone = "ok" | "warn" | "alert";

export type Status =
	| "verificeret"
	| "under undersøgelse"
	| "planlagt"
	| "fundet og rettet"
	| "accepteret"
	| "på pause";

type Comparison = {
	label: string;
	before: number;
	after: number | null;
	tone?: Tone;
};

type SeverityRow = {
	severity: string;
	before: number;
	after: number | null;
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
	status: Status;
};

type Card = {
	title: string;
	body: string;
	status?: Status;
};

type Writeup = {
	title: string;
	paragraphs: string[];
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

type RoadmapItem = {
	title: string;
	status: Status;
};

export const soc = {
	title: "home-soc",
	summary:
		"Mit eget SOC, self-hosted på Wazuh (open source SIEM/XDR). Det overvåger tre maskiner – en Linux-server og to Windows-endpoints – fanger mistænkelig adfærd med Sysmon og scanner for sårbar software. Det hele ligger bag et privat Tailscale-netværk, så der er 0 offentligt exposed SOC-porte.",
	stack: [
		"wazuh 4.14",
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

export const security: Card[] = [
	{
		title: "zero public exposure",
		body: "Alle Wazuh-porte er bundet til Tailscale-IP'en eller localhost. Dashboard (`443`), agent-porte (`1514`/`1515`) og Wazuh API (`55000`) ligger på Tailscale. Indexeren (`9200`) ligger på `127.0.0.1` og kan kun nås fra serveren selv. Den eneste offentlige port er Tailscales WireGuard-port (`41641/udp`), som kun svarer godkendte enheder.",
	},
	{
		title: "docker omgår ufw",
		body: "Dashboardet kunne kortvarigt nås på den offentlige IP. Det fandt jeg ved at teste begge IP'er. Én Docker-port var ikke bundet til Tailscale, og Docker omgår UFW. Nu er alle porte bundet eksplicit, og stakken er udrullet igen.",
		status: "fundet og rettet",
	},
	{
		title: "ssh kun via tailscale",
		body: "Kun nøgle-login, ingen root-login og én nøgle pr. enhed. sshd lytter teknisk på alle interfaces, men UFW kører `default deny (incoming)` og tillader kun trafik på `tailscale0`. Så SSH kan kun nås via Tailscale.",
	},
	{
		title: "hardening af wazuh",
		body: "Default passwords for Wazuhs interne brugere er skiftet. Agenternes version er låst med `apt-mark hold`, så en agent aldrig bliver nyere end manageren.",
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
		"Et privat Tailscale-netværk indeholder serveren soc-01, der kører Wazuh manager, indexer og dashboard og selv har en Wazuh-agent. Indexeren kan kun nås fra serveren selv. Netværket indeholder også to Windows-endpoints, desktop og laptop, der hver kører Wazuh-agent og Sysmon og sender events til manageren over Tailscale. Fra internettet er der ingen exposed SOC-porte. Den eneste offentlige port er Tailscales WireGuard-port.",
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
	caption:
		"Alt kører inde i tailnettet. Endpoints sender events til manageren, og dashboardet kan kun nås via Tailscale.",
};

export const live = {
	tacticsNote:
		"Command and Control var domineret af en false positive (PowerShell policy-test), som nu er tunet væk. Tallet falder, efterhånden som de gamle alerts glider ud af 7-dagesvinduet." as
			| string
			| null,
	footer:
		"Aggregerede tal, forsinket mindst 1 time. Signeret med Ed25519 på SOC-serveren og verificeret her før visning. Hjemmesiden har ingen forbindelse ind til SOC'et.",
};

export const vulnerabilities = {
	baseline:
		"Baseline 1. december 2026 før patching (soc-01 og desktop): 3.408 fund i alt, heraf 678 uden score.",
	comparisons: [
		{ label: "critical", before: 125, after: 68, tone: "alert" },
		{ label: "fund med score", before: 2730, after: 1530 },
	] satisfies Comparison[],
	caveat:
		"„Efter“-tallet inkluderer laptoppen, som ikke var med i baseline, og desktop er ikke patchet endnu. Det reelle fald er derfor større.",
	bySeverity: [
		{ severity: "critical", before: 125, after: 68 },
		{ severity: "high", before: 1087, after: 616 },
		{ severity: "medium", before: 1476, after: 807 },
		{ severity: "low", before: 42, after: 39 },
		{ severity: "uden score", before: 678, after: null },
	] satisfies SeverityRow[],
	writeup: {
		title: "3.408 fund – men ikke 3.408 problemer",
		paragraphs: [
			"Min første baseline gav 3.408 fund på soc-01 og desktop, heraf 125 critical. Det lyder voldsomt. Men tallet alene siger ikke ret meget om, hvor meget arbejde der faktisk ligger.",
			"Jeg grupperede fundene pr. pakke i stedet for pr. CVE, og så blev det tydeligt: 97 % af serverens fund kom fra to kernepakker. Den gamle kerne lå tilbage efter en opdatering og gav præcis de samme fund som den nye. Jeg fjernede den ubrugte kerne.",
			"På desktop kom størstedelen af fundene fra en gammel Python 3.10-installation, og nogle af critical-fundene kom fra forældede ASP.NET Core-runtimes. Desktop er ikke patchet endnu.",
			"Kernen, serveren kører nu (`6.8.0-151`), er den nyeste, der findes – men Wazuh flagger stadig mange kernefund på den. Wazuh er kendt for at være støjende på Ubuntu-kerner. Jeg forventer, at mange af dem er markeret „not affected“ eller „deferred“ af Ubuntu eller gælder drivere, en VPS ikke bruger. Det har jeg ikke tjekket endnu. Triagen mod Ubuntus CVE-tracker er planlagt.",
		],
	} satisfies Writeup,
};

export const stats: Stat[] = [
	{ label: "overvågede maskiner", value: 3, detail: "1 linux · 2 windows" },
	{ label: "verificerede detections", value: 1, detail: "mitre att&ck" },
	{ label: "false positives analyseret", value: 2 },
	{ label: "custom tuning-regler", value: 1, detail: "child af 92213" },
	{ label: "offentligt exposed SOC-porte", value: 0, tone: "ok" },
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
	"Jeg lavede en kontrolleret test af persistence via registry run keys. Med `reg add` lagde jeg en værdi i Run-nøglen på laptoppen, og Wazuh lavede en alert på regel `92302` (niveau 6) på under et minut.";

export const tuning = {
	title: "niveau 15 uden risiko",
	rule: "92213",
	ruleName: "Executable file dropped in folder commonly used by malware",
	technique: "T1105",
	status: "verificeret" as Status,
	facts: [
		{ label: "niveau", value: "15" },
		{ label: "alerts på under et døgn", value: "866" },
		{ label: "før tuning", value: "2/min" },
		{ label: "efter deploy", value: "0" },
	] satisfies Fact[],
	sections: [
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
				"Jeg tjekkede binærens Authenticode-signatur. Den er gyldig, udstedt til ASUSTeK og signeret af DigiCert.",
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
	] satisfies Writeup[],
	lesson:
		"En høj severity er ikke det samme som en høj risiko. Tun kun det, der er både harmløst og støjende, og gør det smalt og begrundet.",
	related: [
		{
			title: "når sikkerhedsværktøjet ligner en angriber",
			paragraphs: [
				"Efter en genstart af agenten fik jeg Sysmon-alerts som „Discovery activity executed“ (`92031`) og „SecEdit.exe launched by powershell.exe“ (`92066`). Det var Wazuhs egen konfigurationsscanning (SCA), der kørte, fordi agenten bruger 32-bit PowerShell og SecEdit.",
				"Reglerne kan ikke se forskel på en angribers rekognoscering og mit eget værktøj. Det er netop derfor, de skal tunes.",
			],
		},
		{
			title: "harmløst, men bevidst ikke tunet",
			paragraphs: [
				"Steams hardware-updater (PyInstaller, der pakker DLL'er ud i `%TEMP%\\_MEI…`), Edges komponent-opdatering og `bun`, der pakker værktøjer ud, giver også regel `92213`.",
				"De forekommer sjældent og er reelle „exe i Temp“-hændelser. Dem triagerer jeg manuelt i stedet for at undertrykke dem.",
			],
		},
	] satisfies Writeup[],
};

export const pipeline = {
	intro:
		"Hjemmesiden spørger aldrig SOC'et om noget. SOC'et pusher selv data ud – udgående og signeret, én gang i timen. Der er ingen indgående forbindelse til serveren, og jeg har ikke åbnet nogen port til det.",
	steps: [
		{
			name: "soc-01",
			role: "exporter",
			detail:
				"Python-script, der kører som en systembruger uden login-shell. Startes af en systemd-timer hver time med op til 5 min tilfældig forsinkelse.",
		},
		{
			name: "cloudflare waf",
			role: "foran sitet",
			detail:
				"`/api/soc-stats` tager kun imod serverens IPv4 og IPv6 (/64). Alle andre får 403, før de når API-routen.",
		},
		{
			name: "api-route",
			role: "next.js på vercel",
			detail:
				"`application/json` op til 8 KB → signatur → allowlist-skema → replay-tjek.",
		},
		{
			name: "vercel blob",
			role: "privat lager",
			detail: "Én envelope: payload og signatur.",
		},
		{
			name: "/soc",
			role: "denne side",
			detail:
				"Verificerer signaturen igen ved hver læsning. Er dataene over 3 timer gamle, står der „data forsinket“.",
		},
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
	exposure: {
		value: "1.3",
		max: "10",
		verdict: "OK",
		label: "exposure-score",
		note: "Målt med `systemd-analyze security` på exporter-servicen. De fleste standardservices ligger på 9–10.",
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
			"Kun aggregerede tal forlader serveren, og tidsvinduet slutter 1 time før kørslen. Det er bevidst.",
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

export const fixes: Fix[] = [
	{
		problem:
			"Wazuh-dashboardet var kortvarigt tilgængeligt på den offentlige IP",
		found: "Test af begge IP'er",
		fix: "Én Docker-port var ikke bundet til Tailscale, fordi Docker omgår UFW. Alle porte er nu bundet eksplicit, og stakken er udrullet igen.",
	},
	{
		problem: "Windows-agenten blev ikke installeret",
		found: "Servicen fandtes ikke efter installationen",
		fix: "`msiexec /q` fejler lydløst uden administratorrettigheder og kører asynkront. Installationen køres nu som administrator og venter, til den er færdig.",
	},
	{
		problem: "Sysmon-loggen blev læst to gange",
		found: "Advarsel om dubletter i agentloggen",
		fix: "Konfigurationen fandtes både lokalt og centralt. Den lokale er fjernet.",
	},
	{
		problem: "Langsomt dashboard",
		found: "`tailscale ping` viste, at trafikken gik via relay (DERP)",
		fix: "WireGuard-porten er åbnet for direkte forbindelser. På restriktive netværk falder Tailscale tilbage til relay.",
	},
	{
		problem: "Gammel kerne gav dobbelte sårbarhedsfund",
		found: "Gruppering af fund pr. pakke",
		fix: "Den ubrugte kerne er fjernet.",
	},
	{
		problem: "WAF-reglen blokerede min egen server",
		found: "Cloudflares firewall-log viste blokering fra serverens IPv6",
		fix: "Serverens IPv6-subnet er tilføjet til reglen ved siden af IPv4.",
	},
	{
		problem:
			"Dashboardet hang i et loop mellem health check og overview efter en genstart",
		found:
			"`api.log` viste „daemons not ready (restarting)“, selvom `wazuh-control status` viste, at alt kørte",
		fix: "Genstartsknappen i dashboardet efterlod en `.restart`-markørfil, som overlevede en `docker restart`. Filen er slettet, og manageren genstartes nu altid med `docker restart`.",
	},
];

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
		title: "kernefund er ikke triageret",
		body: "Der er stadig mange kernefund på serveren, som jeg ikke har gennemgået mod Ubuntus CVE-tracker endnu.",
		status: "planlagt",
	},
	{
		title: "selvsigneret certifikat",
		body: "Dashboardet bruger et selvsigneret certifikat. Det kan kun nås via Tailscale, så det accepterer jeg.",
		status: "accepteret",
	},
];

export const roadmap: RoadmapItem[] = [
	{
		title: "triage af resterende kernefund mod Ubuntus CVE-tracker",
		status: "planlagt",
	},
	{
		title: "patching af desktop og en ny sårbarheds-baseline",
		status: "planlagt",
	},
	{
		title: "rotation af credentials for Wazuh API-brugeren",
		status: "planlagt",
	},
	{
		title: "2FA på Tailscale-kontoen og konfiguration i git til genopbygning",
		status: "planlagt",
	},
	{
		title: "Atomic Red Team: systematiske tests af flere ATT&CK-teknikker",
		status: "planlagt",
	},
	{ title: "CrowdSec", status: "planlagt" },
	{
		title: "honeypot – serveren er købt, men ikke koblet på",
		status: "på pause",
	},
];

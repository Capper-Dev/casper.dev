type Entry = { term: string; body: string };

export const glossary = {
	soc: {
		term: "SOC",
		body: "Security Operations Center. Stedet, hvor man samler logs fra sine maskiner og holder øje med, om der sker noget mistænkeligt.",
	},
	siem: {
		term: "SIEM",
		body: "Security Information and Event Management. Software, der samler logs fra mange maskiner ét sted og holder dem op mod regler, så mistænkelige ting bliver til alerts.",
	},
	wazuh: {
		term: "Wazuh",
		body: "Et open source SIEM/XDR. Det er motoren i mit SOC: det samler logs, kører regler, laver alerts og scanner for sårbarheder.",
	},
	agent: {
		term: "agent",
		body: "Et lille program på hver overvåget maskine. Det samler logs og sender dem til Wazuh-manageren.",
	},
	endpoint: {
		term: "endpoint",
		body: "En maskine, som en bruger sidder ved. I mit SOC er det en desktop og en laptop.",
	},
	sysmon: {
		term: "Sysmon",
		body: "Et gratis værktøj fra Microsoft, der logger detaljer om, hvad Windows laver: hvilke processer der starter, hvem der startede dem, og hvilke filer og registry-nøgler der ændres.",
	},
	alert: {
		term: "alert",
		body: "Når en log matcher en regel, laver Wazuh en alert. Det er et flag, der siger: kig på det her.",
	},
	level: {
		term: "regel-niveau",
		body: "Hver Wazuh-regel har et niveau. Jo højere, jo mere alvorligt. Jeg grupperer dem som lav (0–6), mellem (7–11), høj (12–14) og critical (15+).",
	},
	"false-positive": {
		term: "false positive",
		body: "En alert på noget, der viser sig at være harmløst. Reglen gjorde sit arbejde, men det var ikke et angreb.",
	},
	tuning: {
		term: "tuning",
		body: "At tilpasse regler til sit eget miljø, så harmløs støj forsvinder, uden at man bliver blind for de rigtige angreb.",
	},
	triage: {
		term: "triage",
		body: "At gennemgå en alert og afgøre, om den er farlig, harmløs eller kræver mere undersøgelse.",
	},
	mitre: {
		term: "MITRE ATT&CK",
		body: "En offentlig vidensbase over, hvordan angribere arbejder. Den deler angreb op i taktikker og teknikker med faste ID'er, fx T1547.001.",
	},
	tactic: {
		term: "taktik vs. teknik",
		body: "En taktik er angriberens mål, fx Persistence: at blive på maskinen. En teknik er måden, det gøres på, fx at lægge et program i en Run-nøgle i registry.",
	},
	vulnerability: {
		term: "sårbarhed",
		body: "En fejl i software, som en angriber kan udnytte. Kendte sårbarheder får et CVE-ID.",
	},
	cve: {
		term: "CVE",
		body: "Common Vulnerabilities and Exposures. Et offentligt ID for en kendt sårbarhed, skrevet som CVE-år-nummer.",
	},
	severity: {
		term: "severity",
		body: "Hvor alvorlig en sårbarhed er: low, medium, high eller critical. Den bygger typisk på en CVSS-score.",
	},
	patching: {
		term: "patching",
		body: "At installere opdateringer, der lukker kendte sårbarheder.",
	},
	vpn: {
		term: "VPN",
		body: "Virtual Private Network. En krypteret tunnel mellem enheder, så trafikken hverken kan læses eller nås udefra.",
	},
	tailscale: {
		term: "Tailscale",
		body: "En VPN bygget på WireGuard. Den laver et privat netværk mellem mine enheder, så de kan nå hinanden, uden at noget ligger åbent på internettet.",
	},
	wireguard: {
		term: "WireGuard",
		body: "En moderne VPN-protokol. Den svarer kun på pakker, der er krypteret med en godkendt enheds nøgle.",
	},
	firewall: {
		term: "firewall",
		body: "Regler for, hvilken netværkstrafik der må komme ind og ud af en maskine.",
	},
	ufw: {
		term: "UFW",
		body: "Uncomplicated Firewall, Ubuntus firewall. Jeg kører den med default deny, så alt indgående er blokeret, medmindre jeg selv har tilladt det.",
	},
	exposure: {
		term: "exposure",
		body: "Hvor meget af et system der kan nås udefra. Mindre exposure betyder færre steder at angribe.",
	},
	hardening: {
		term: "hardening",
		body: "At gøre et system sværere at angribe ved at slå unødvendige ting fra og stramme rettigheder.",
	},
	systemd: {
		term: "systemd",
		body: "Den del af Linux, der starter og styrer services. Den kan også spærre en service inde, så den kun kan det, den skal.",
	},
	signature: {
		term: "signatur",
		body: "Et kryptografisk bevis for, at data kommer fra den, der har den private nøgle, og ikke er ændret undervejs. Alle med den offentlige nøgle kan tjekke det.",
	},
	ed25519: {
		term: "Ed25519",
		body: "En moderne signaturalgoritme. Jeg bruger den til at signere tallene, før de forlader serveren.",
	},
	replay: {
		term: "replay-angreb",
		body: "Når en angriber opsnapper en gyldig besked og sender den igen senere. Signaturen er stadig gyldig, så man skal også tjekke, at data er nye.",
	},
	waf: {
		term: "WAF",
		body: "Web Application Firewall. Et filter foran hjemmesiden, der blokerer requests, før de når koden.",
	},
	minimization: {
		term: "data minimization",
		body: "Kun at dele den data, der er strengt nødvendig. Det, man ikke deler, kan ikke lække.",
	},
	"supply-chain": {
		term: "supply-chain-angreb",
		body: "Et angreb, der rammer en gennem noget, man stoler på, fx en opdatering eller en pakke fra en tredjepart.",
	},
	push: {
		term: "push",
		body: "Afsenderen sender selv data ud, i stedet for at modtageren henter dem. Så behøver ingen at kunne forbinde ind til afsenderen.",
	},
	sca: {
		term: "SCA",
		body: "Security Configuration Assessment. Wazuhs egen scanning af, om en maskines opsætning følger sikkerhedsanbefalinger.",
	},
	mcp: {
		term: "MCP",
		body: "Model Context Protocol. En standard, der lader en AI som Claude bruge eksterne værktøjer, fx til at søge i Wazuh.",
	},
	"prompt-injection": {
		term: "prompt injection",
		body: "Når tekst, som en AI læser, indeholder skjulte instruktioner, og AI'en følger dem i stedet for brugerens. I et SOC kan en angriber gemme sådan tekst i fx et filnavn.",
	},
	"least-privilege": {
		term: "least privilege",
		body: "Princippet om at give en bruger eller et program præcis den adgang, det skal bruge, og intet mere.",
	},
	"human-in-the-loop": {
		term: "human-in-the-loop",
		body: "En automatisering, hvor et menneske skal godkende, før noget bliver til virkelighed.",
	},
	asciicast: {
		term: "asciicast",
		body: "Et filformat til terminal-optagelser. Det gemmer teksten og timingen, ikke billeder, så afspilningen er rigtig tekst, man kan markere og kopiere.",
	},
	honeypot: {
		term: "honeypot",
		body: "En server, der kun findes for at blive angrebet. Alt, angriberne gør, bliver logget, så man kan lære af det – uden at noget rigtigt er i fare.",
	},
	cowrie: {
		term: "Cowrie",
		body: "En open source honeypot, der lader som om, den er en Linux-server med SSH og Telnet. Angriberne får en falsk shell, og alt, de skriver, bliver logget.",
	},
	telnet: {
		term: "Telnet",
		body: "En gammel, ukrypteret måde at logge ind på en maskine over netværket. Mange billige routere og kameraer har den stadig åben, og det udnytter botnets.",
	},
	egress: {
		term: "egress",
		body: "Trafik, der går ud fra en maskine. Blokerer man egress, kan en angriber ikke hente malware ned eller bruge maskinen til at angribe andre.",
	},
	botnet: {
		term: "botnet",
		body: "Et netværk af inficerede maskiner, som en angriber styrer. Mirai er et kendt botnet, der overtager IoT-enheder som routere og kameraer med svage passwords.",
	},
	"kill-chain": {
		term: "kill chain",
		body: "Trinene i et angreb, fra første kontakt til målet er nået. Bryder man kæden ét sted, lykkes angrebet ikke.",
	},
	busybox: {
		term: "BusyBox",
		body: "Et lille program, der samler mange Linux-kommandoer i én fil. Det bruges på næsten alle IoT-enheder, så botnets tjekker efter det.",
	},
	capabilities: {
		term: "capabilities",
		body: "Linux deler root-rettigheder op i små bidder, fx retten til at ændre netværk. Fjerner man dem alle, kan en proces ikke meget, selv hvis den kører som root.",
	},
	fingerprint: {
		term: "fingeraftryk",
		body: "En kort, unik kode for en servers nøgle. Ændrer den sig uventet, kan det betyde, at nogen sidder imellem dig og serveren.",
	},
	rootcheck: {
		term: "rootcheck",
		body: "En ældre Wazuh-funktion, der leder efter tegn på rootkits og trojanske programmer, bl.a. ved at sammenligne systemfiler med kendte tekst-signaturer.",
	},
	"dpkg-verify": {
		term: "dpkg --verify",
		body: "En kommando, der sammenligner installerede filer med checksummerne i Ubuntus signerede pakker. Afviger en fil, er den blevet ændret.",
	},
	authenticode: {
		term: "Authenticode",
		body: "Microsofts system til at signere programmer. En gyldig signatur viser, hvem der har udgivet filen, og at den ikke er ændret.",
	},
	x25519mlkem768: {
		term: "X25519MLKEM768",
		body: "Hybrid nøgleudveksling i TLS: klassisk X25519 kombineret med post-quantum ML-KEM-768. Forbindelsen er sikker, så længe bare én af de to holder.",
	},
	"forward-secrecy": {
		term: "forward secrecy",
		body: "Hver forbindelse får sin egen midlertidige nøgle. Lækker serverens nøgle senere, kan gammel optaget trafik stadig ikke dekrypteres.",
	},
	"harvest-now": {
		term: "harvest now, decrypt later",
		body: "En angriber optager krypteret trafik i dag og gemmer den, indtil en kvantecomputer kan bryde krypteringen.",
	},
	hsts: {
		term: "HSTS",
		body: "HTTP Strict Transport Security. Siger til browseren, at sitet kun må hentes over HTTPS, så en angriber ikke kan nedgradere forbindelsen til HTTP.",
	},
} satisfies Record<string, Entry>;

type TermId = keyof typeof glossary;

const isTermId = (id: string): id is TermId => Object.hasOwn(glossary, id);

export function lookup(id: string): Entry {
	if (!isTermId(id)) throw new Error(`Unknown glossary term: ${id}`);
	return glossary[id];
}

export type SimRule = {
	id: string;
	level: number;
	mitre: string | null;
	description: string;
};

export const simRules = {
	connection: {
		id: "100201",
		level: 3,
		mitre: null,
		description: "Honeypot: new connection",
	},
	failedLogin: {
		id: "100202",
		level: 3,
		mitre: "T1110",
		description: "Honeypot: failed login attempt",
	},
	login: {
		id: "100203",
		level: 6,
		mitre: "T1078",
		description: "Honeypot: attacker logged in",
	},
	command: {
		id: "100204",
		level: 8,
		mitre: "T1059",
		description: "Honeypot: attacker ran a command",
	},
	download: {
		id: "100205",
		level: 10,
		mitre: "T1105",
		description: "Honeypot: malware download/upload attempt",
	},
} satisfies Record<string, SimRule>;

export type SimAlert = SimRule & { seq: number; at: number; detail: string };

export type SimLineKind = "out" | "input" | "note";
export type SimLine = { kind: SimLineKind; text: string };

export type MissionId = "login" | "whoami" | "arch" | "download";

export const MISSIONS: MissionId[] = ["login", "whoami", "arch", "download"];

export type SimState = {
	phase: "login" | "password" | "shell" | "closed";
	user: string;
	cwd: string;
	history: string[];
	alerts: SimAlert[];
	missions: MissionId[];
	seen: { whoami: boolean; host: boolean };
	downloadBlocked: boolean;
	seq: number;
};

export type SimResult = {
	state: SimState;
	lines: SimLine[];
	clear?: boolean;
	finished?: boolean;
};

export const HOST = "srv-db01";
const HOME = "/root";
const MAX_INPUT = 256;
const MAX_HISTORY = 100;

const MOTD = [
	"",
	"The programs included with the Debian GNU/Linux system are free software;",
	"the exact distribution terms for each program are described in the",
	"individual files in /usr/share/doc/*/copyright.",
	"",
	"Debian GNU/Linux comes with ABSOLUTELY NO WARRANTY, to the extent",
	"permitted by applicable law.",
];

const TREE: Record<string, string[]> = {
	"/": [
		"bin",
		"boot",
		"dev",
		"etc",
		"home",
		"lib",
		"proc",
		"root",
		"tmp",
		"usr",
		"var",
	],
	"/root": [],
	"/home": [],
	"/tmp": [],
	"/etc": ["hostname", "hosts", "passwd", "shadow", "ssh"],
	"/var": ["log", "tmp", "www"],
	"/usr": ["bin", "lib", "local", "sbin", "share"],
	"/bin": ["bash", "cat", "ls", "ps", "sh", "uname"],
	"/boot": [],
	"/dev": ["null", "shm", "tty"],
	"/lib": [],
	"/proc": ["cpuinfo", "meminfo", "version"],
};

const ROOT_LA = [
	"total 24",
	"drwx------  3 root root 4096 Dec  3 08:12 .",
	"drwxr-xr-x 22 root root 4096 Nov 14 10:31 ..",
	"-rw-------  1 root root  412 Dec  3 08:12 .bash_history",
	"-rw-r--r--  1 root root  570 Jan 31  2010 .bashrc",
	"-rw-r--r--  1 root root  148 Aug 17  2015 .profile",
	"drwx------  2 root root 4096 Nov 14 10:33 .ssh",
];

const FILES: Record<string, string[]> = {
	"/etc/passwd": [
		"root:x:0:0:root:/root:/bin/bash",
		"daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin",
		"bin:x:2:2:bin:/bin:/usr/sbin/nologin",
		"sys:x:3:3:sys:/dev:/usr/sbin/nologin",
		"www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin",
		"mysql:x:105:112:MySQL Server,,,:/nonexistent:/bin/false",
		"sshd:x:106:65534::/run/sshd:/usr/sbin/nologin",
	],
	"/etc/hostname": [HOST],
	"/proc/cpuinfo": [
		"processor\t: 0",
		"vendor_id\t: GenuineIntel",
		"model name\t: Intel(R) Xeon(R) CPU E5-2680 v4 @ 2.40GHz",
		"cpu MHz\t\t: 2399.998",
		"cache size\t: 35840 KB",
		"flags\t\t: fpu vme de pse tsc msr pae mce cx8 apic sep mtrr",
	],
};

const UNAME = {
	s: "Linux",
	n: HOST,
	r: "5.10.0-28-amd64",
	v: "#1 SMP Debian 5.10.209-2 (2024-01-31)",
	m: "x86_64",
};

const COMMANDS = [
	"whoami",
	"id",
	"uname -a",
	"uname -m",
	"hostname",
	"pwd",
	"ls",
	"ls -la",
	"cd <mappe>",
	"cat /etc/passwd",
	"cat /proc/cpuinfo",
	"ps",
	"w",
	"free",
	"history",
	"clear",
	"wget <url>",
	"curl <url>",
	"exit",
];

export function initialState(): SimState {
	return {
		phase: "login",
		user: "",
		cwd: HOME,
		history: [],
		alerts: [],
		missions: [],
		seen: { whoami: false, host: false },
		downloadBlocked: false,
		seq: 0,
	};
}

export function prompt(state: SimState): string {
	if (state.phase === "login") return "login: ";
	if (state.phase === "password") return "Password: ";
	if (state.phase === "closed") return "";
	const dir = state.cwd === HOME ? "~" : state.cwd;
	return `root@${HOST}:${dir}# `;
}

function alert(
	state: SimState,
	rule: SimRule,
	detail: string,
	now: number,
): SimState {
	const seq = state.seq + 1;
	return {
		...state,
		seq,
		alerts: [...state.alerts, { ...rule, seq, at: now, detail }],
	};
}

function complete(state: SimState, mission: MissionId): SimState {
	return state.missions.includes(mission)
		? state
		: { ...state, missions: [...state.missions, mission] };
}

export function start(now: number): SimResult {
	const state = alert(initialState(), simRules.connection, "telnet", now);
	return { state, lines: [] };
}

function resolve(cwd: string, target: string): string {
	if (target === "~" || target === "") return HOME;
	const parts = (target.startsWith("/") ? target : `${cwd}/${target}`)
		.split("/")
		.filter(Boolean);
	const stack: string[] = [];
	for (const part of parts) {
		if (part === ".") continue;
		if (part === "..") stack.pop();
		else stack.push(part);
	}
	return `/${stack.join("/")}`;
}

const out = (...text: string[]): SimLine[] =>
	text.map((t) => ({ kind: "out", text: t }));

function hostOf(url: string): string {
	const stripped = url.replace(/^[a-z]+:\/\//i, "");
	return stripped.split(/[/:]/)[0] || url;
}

function run(
	state: SimState,
	command: string,
	now: number,
): { state: SimState; lines: SimLine[]; clear?: boolean; finished?: boolean } {
	const [name = "", ...args] = command.split(/\s+/);
	const arg = args.join(" ");
	let next = alert(state, simRules.command, command, now);

	switch (name) {
		case "whoami":
			next = { ...next, seen: { ...next.seen, whoami: true } };
			return { state: next, lines: out("root") };
		case "id":
			next = { ...next, seen: { ...next.seen, whoami: true } };
			return {
				state: next,
				lines: out("uid=0(root) gid=0(root) groups=0(root)"),
			};
		case "hostname":
			next = { ...next, seen: { ...next.seen, host: true } };
			return { state: next, lines: out(HOST) };
		case "uname": {
			const flags = arg.replace(/-/g, "");
			if (flags.includes("a")) {
				next = complete(
					{ ...next, seen: { ...next.seen, host: true } },
					"arch",
				);
				return {
					state: next,
					lines: out(
						`${UNAME.s} ${UNAME.n} ${UNAME.r} ${UNAME.v} ${UNAME.m} GNU/Linux`,
					),
				};
			}
			if (flags === "") return { state: next, lines: out(UNAME.s) };
			const keys = [...flags].filter((f): f is keyof typeof UNAME =>
				Object.hasOwn(UNAME, f),
			);
			if (keys.length !== flags.length)
				return {
					state: next,
					lines: out(`uname: invalid option -- '${flags}'`),
				};
			if (keys.includes("m")) next = complete(next, "arch");
			if (keys.includes("n"))
				next = { ...next, seen: { ...next.seen, host: true } };
			return { state: next, lines: out(keys.map((k) => UNAME[k]).join(" ")) };
		}
		case "pwd":
			return { state: next, lines: out(next.cwd) };
		case "ls": {
			const long = args.some((a) => a.startsWith("-") && a.includes("l"));
			const target = args.find((a) => !a.startsWith("-"));
			const dir = target ? resolve(next.cwd, target) : next.cwd;
			const entries = TREE[dir];
			if (!entries)
				return {
					state: next,
					lines: out(
						`ls: cannot access '${target}': No such file or directory`,
					),
				};
			if (long && dir === HOME) return { state: next, lines: out(...ROOT_LA) };
			if (long)
				return {
					state: next,
					lines: out(
						`total ${entries.length * 4}`,
						...entries.map(
							(e) => `drwxr-xr-x  2 root root 4096 Nov 14 10:31 ${e}`,
						),
					),
				};
			return {
				state: next,
				lines: entries.length ? out(entries.join("  ")) : [],
			};
		}
		case "cd": {
			const dir = resolve(next.cwd, arg);
			if (!TREE[dir])
				return {
					state: next,
					lines: out(`-bash: cd: ${arg}: No such file or directory`),
				};
			return { state: { ...next, cwd: dir }, lines: [] };
		}
		case "cat": {
			if (!arg) return { state: next, lines: [] };
			const path = resolve(next.cwd, arg);
			const content = FILES[path];
			if (!content)
				return {
					state: next,
					lines: out(`cat: ${arg}: No such file or directory`),
				};
			if (path === "/proc/cpuinfo") next = complete(next, "arch");
			if (path === "/etc/hostname")
				next = { ...next, seen: { ...next.seen, host: true } };
			return { state: next, lines: out(...content) };
		}
		case "ps":
			return {
				state: next,
				lines: out(
					"  PID TTY          TIME CMD",
					" 4812 pts/0    00:00:00 bash",
					" 4851 pts/0    00:00:00 ps",
				),
			};
		case "w":
			return {
				state: next,
				lines: out(
					" 08:14:02 up 19 days,  3:41,  1 user,  load average: 0.08, 0.03, 0.01",
					"USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT",
					"root     pts/0    [ip]             08:12    0.00s  0.02s  0.00s w",
				),
			};
		case "free":
			return {
				state: next,
				lines: out(
					"               total        used        free      shared  buff/cache   available",
					"Mem:         2048000      612340      948120        8640      487540     1286340",
					"Swap:        1048572           0     1048572",
				),
			};
		case "history":
			return {
				state: next,
				lines: out(
					...next.history.map(
						(h, i) => `${String(i + 1).padStart(5, " ")}  ${h}`,
					),
				),
			};
		case "clear":
			return { state: next, lines: [], clear: true };
		case "help":
			return {
				state: next,
				lines: [
					{ kind: "note", text: "Kommandoer, simuleringen kender:" },
					...out(COMMANDS.join(", ")),
				],
			};
		case "exit":
		case "logout":
			return {
				state: { ...next, phase: "closed" },
				lines: out("logout"),
				finished: true,
			};
		case "wget":
		case "curl": {
			const url = args.find((a) => !a.startsWith("-"));
			if (!url)
				return {
					state: next,
					lines: out(
						name === "wget"
							? "wget: missing URL"
							: "curl: try 'curl --help' for more information",
					),
				};
			const host = hostOf(url);
			next = alert(next, simRules.download, command, now);
			next = complete({ ...next, downloadBlocked: true }, "download");
			return {
				state: next,
				lines: [
					...out(
						name === "wget"
							? `Connecting to ${host}... failed: Connection timed out.`
							: `curl: (28) Failed to connect to ${host}: Connection timed out`,
					),
					{ kind: "note", text: "Blokeret af honeypottens egress-firewall." },
				],
				finished: true,
			};
		}
		default:
			return {
				state: next,
				lines: out(`-bash: ${name}: command not found`),
			};
	}
}

export function submit(state: SimState, raw: string, now: number): SimResult {
	const input = raw.slice(0, MAX_INPUT);

	if (state.phase === "closed") return { state, lines: [] };

	if (state.phase === "login") {
		const user = input.trim();
		return {
			state: { ...state, phase: "password", user },
			lines: [{ kind: "input", text: `login: ${user}` }],
		};
	}

	if (state.phase === "password") {
		const ok = state.user === "root" && input !== "root";
		const echoed: SimLine = { kind: "input", text: "Password: " };
		if (!ok) {
			const next = alert(
				{ ...state, phase: "login", user: "" },
				simRules.failedLogin,
				`login: ${state.user}`,
				now,
			);
			return {
				state: next,
				lines: [echoed, ...out("", "Login incorrect")],
			};
		}
		let next = alert(
			{ ...state, phase: "shell", cwd: HOME },
			simRules.login,
			"login: root",
			now,
		);
		next = complete(next, "login");
		return { state: next, lines: [echoed, ...out(...MOTD)] };
	}

	const command = input.trim();
	const echoed: SimLine = { kind: "input", text: `${prompt(state)}${input}` };
	if (!command) return { state, lines: [echoed] };

	const withHistory = {
		...state,
		history: [...state.history, command].slice(-MAX_HISTORY),
	};
	const result = run(withHistory, command, now);
	let next = result.state;
	if (next.seen.whoami && next.seen.host) next = complete(next, "whoami");
	return {
		state: next,
		lines: [echoed, ...result.lines],
		clear: result.clear,
		finished:
			result.finished || MISSIONS.every((m) => next.missions.includes(m)),
	};
}

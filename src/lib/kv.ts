import { Redis } from "@upstash/redis";

let client: Redis | undefined;

function redis(): Redis {
	client ??= Redis.fromEnv({
		automaticDeserialization: false,
		cache: "default",
	});
	return client;
}

export async function readText(
	key: string,
	maxBytes: number,
): Promise<string | null> {
	const value = await redis().get<string>(key);
	if (typeof value !== "string") return null;
	return Buffer.byteLength(value, "utf8") > maxBytes ? null : value;
}

export async function writeText(key: string, value: string): Promise<void> {
	await redis().set(key, value);
}

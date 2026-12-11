const clamp = (n, min, max, fallback) =>
	Number.isFinite(Number(n))
		? Math.max(min, Math.min(max, Number(n)))
		: fallback;
const label = (v, fallback, max = 100) =>
	typeof v === "string" && v.trim() ? v.trim().slice(0, max) : fallback;
const color = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : fallback);
export function validateDesign(v) {
	if (
		!v ||
		typeof v !== "object" ||
		!["collect", "catch", "dodge"].includes(v.mode)
	)
		throw new Error(
			"The model returned an unsupported game. Try a collecting, catching or dodging idea.",
		);
	const result = {
		version: 1,
		title: label(v.title, "Tiny game", 60),
		mode: v.mode,
		objective: label(
			v.objective,
			"Collect the targets and avoid hazards.",
			240,
		),
		seconds: Math.round(clamp(v.seconds, 15, 120, 40)),
		target: Math.round(clamp(v.target, 1, 50, 10)),
		player: label(v.player, "🧑‍🚀", 10),
		collectible: label(v.collectible, "🌙", 10),
		hazard: label(v.hazard, "🪨", 10),
		background: color(v.background, "#132941"),
		accent: color(v.accent, "#ffd976"),
		speed: clamp(v.speed, 100, 450, 230),
		hazards: Math.round(clamp(v.hazards, 0, 8, 3)),
		seed: Math.round(clamp(v.seed, 1, 2147483646, 92417)),
	};
	result.objective = `${result.mode === "dodge" ? `Survive for ${result.seconds} seconds.` : `${result.mode === "catch" ? "Catch" : "Collect"} ${result.target} ${result.collectible} in ${result.seconds} seconds.`} ${result.hazards ? `Avoid ${result.hazard}. You have three lives.` : "No hazards this round."}`;
	return result;
}
export const sample = validateDesign({
	title: "Mooncatch",
	mode: "catch",
	objective: "Catch 10 moons before time runs out. Avoid space junk.",
	seconds: 40,
	target: 10,
	player: "🧑‍🚀",
	collectible: "🌙",
	hazard: "🪨",
	background: "#132941",
	accent: "#ffd976",
	speed: 280,
	hazards: 3,
	seed: 1012,
});
export function encodeDesign(spec) {
	const bytes = new TextEncoder().encode(JSON.stringify(validateDesign(spec)));
	return btoa(String.fromCharCode(...bytes))
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replace(/=+$/, "");
}
export function decodeDesign(encoded) {
	if (encoded.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(encoded))
		throw new Error("This shared game link is invalid or too large.");
	try {
		return validateDesign(
			JSON.parse(
				new TextDecoder().decode(
					Uint8Array.from(
						atob(encoded.replaceAll("-", "+").replaceAll("_", "/")),
						(c) => c.charCodeAt(0),
					),
				),
			),
		);
	} catch {
		throw new Error(
			"This shared game could not be read. Ask its creator for a new link.",
		);
	}
}

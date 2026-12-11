import {
	chat,
	parseObject,
	download,
	store,
	restore,
	showError,
} from "./core.js";
import {
	validateDesign,
	sample,
	encodeDesign,
	decodeDesign,
} from "./design.js";
import { startGame } from "./engine.js";
const $ = (id) => document.getElementById(id),
	connect = document.querySelector("polli-connect");
let design = sample,
	game = null,
	controller = null;
let saved = restore("pocket-arcade-designs", []);
if (!Array.isArray(saved)) saved = [];
function render(source = "Generated design") {
	game?.destroy();
	game = null;
	$("game-title").textContent = $("cover-title").textContent = design.title;
	$("objective").textContent = design.objective;
	$("source-label").textContent = source;
	$("cover").hidden = false;
	$("start").textContent = "Play game";
	$("game-state").textContent = "Ready to play";
	$("pause").textContent = "Pause";
	for (const key of ["title", "target", "seconds", "speed", "hazards"])
		$(key).value = design[key];
	const canvas = $("game"),
		ctx = canvas.getContext("2d");
	ctx.fillStyle = design.background;
	ctx.fillRect(0, 0, 900, 540);
	ctx.font = "85px system-ui";
	ctx.textAlign = "center";
	ctx.fillText(design.player, 450, 330);
}
function play() {
	$("pause").textContent = "Pause";
	$("cover").hidden = true;
	game?.destroy();
	game = startGame(
		$("game"),
		design,
		(s) => ($("game-state").textContent = s),
		(state) => {
			$("cover-title").textContent = state.won
				? "You did it!"
				: "One more try?";
			$("objective").textContent =
				`${state.score} points in ${Math.floor(state.time)} seconds. ${design.objective}`;
			$("start").textContent = "Play again";
			$("cover").hidden = false;
			$("game-state").textContent = state.won
				? "Round complete"
				: "Round ended";
		},
	);
}
$("start").onclick = play;
$("restart").onclick = play;
$("pause").onclick = () => {
	if (game) $("pause").textContent = game.pause() ? "Resume" : "Pause";
};
$("generate").onclick = async () => {
	if (controller) return;
	controller = new AbortController();
	$("generate").disabled = true;
	$("cancel").hidden = false;
	$("status").classList.remove("error");
	try {
		$("status").textContent = "Designing a small playable world…";
		const answer = await chat(
			connect.apiKey,
			"openai/gpt-5.4-nano",
			[
				{
					role: "user",
					content: `Design a tiny arcade game from this idea: ${$("idea").value}. Difficulty ${$("difficulty").value}. Requested mode ${$("mode").value}. Return JSON only with {title,mode,objective,seconds,target,player,collectible,hazard,background,accent,speed,hazards,seed}. mode must be collect (top-down collect targets, roaming hazards), catch (catch falling targets, some falling hazards), or dodge (survive falling hazards). Use one emoji each for player,collectible,hazard. Colors are 6-digit hex. seconds 15-120, target 1-50, speed 100-450, hazards 0-8, positive integer seed. Title <=60 chars, objective <=240 chars. Explain the actual win condition in objective. The engine controls movement with keyboard or pointer; do not promise jumping, shooting, other levels, sound or mechanics the engine cannot implement.`,
				},
			],
			{ signal: controller.signal, json: true, maxTokens: 650 },
		);
		design = validateDesign(parseObject(answer));
		render();
		$("status").textContent =
			"Your game is ready. Play it, then tune any rule you want.";
	} catch (e) {
		$("status").classList.add("error");
		showError($("status"), e);
	} finally {
		controller = null;
		$("generate").disabled = false;
		$("cancel").hidden = true;
	}
};
$("cancel").onclick = () => controller?.abort();
$("apply").onclick = () => {
	design = validateDesign({
		...design,
		...Object.fromEntries(
			["title", "target", "seconds", "speed", "hazards"].map((k) => [
				k,
				$(k).value,
			]),
		),
	});
	render("Your tuned design");
	play();
};
$("sample").onclick = () => {
	design = sample;
	render("Sample game");
};
$("share").onclick = async () => {
	try {
		const url = new URL(location.href);
		url.hash = `game=${encodeDesign(design)}`;
		try {
			await navigator.clipboard.writeText(url.href);
			$("share-status").textContent =
				"Playable link copied. Anyone with it can play without connecting an account.";
		} catch {
			$("share-url").value = url.href;
			$("share-fallback").hidden = false;
			$("share-url").select();
			$("share-status").textContent = "Copy the playable link below.";
		}
	} catch (e) {
		showError($("share-status"), e);
	}
};
$("download").onclick = async () => {
	try {
		const response = await fetch("engine.js");
		if (!response.ok)
			throw new Error("The standalone game could not be bundled. Try again.");
		const engine = (await response.text()).replace(/^export /gm, "");
		const config = JSON.stringify(design).replaceAll("<", "\\u003c");
		const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pocket Arcade game</title><style>body{margin:0;background:#172033;color:white;font:16px system-ui;text-align:center}canvas{display:block;width:min(100%,1100px);height:auto;margin:auto;touch-action:none}button{padding:12px 25px;font:inherit}a{color:white}p{margin:10px}</style><h1 id="title"></h1><p id="goal"></p><canvas id="game" tabindex="0" width="900" height="540"></canvas><p id="status"></p><button id="play">Play / restart</button><p>Arrow keys / WASD or drag to move. P pauses.</p><a href="https://pollinations.ai/?ref=badge">Made with Pollinations</a><script type="module">${engine}\nconst spec=${config};document.getElementById('title').textContent=spec.title;document.getElementById('goal').textContent=spec.objective;let game;document.getElementById('play').onclick=()=>{game?.destroy();game=startGame(document.getElementById('game'),spec,s=>document.getElementById('status').textContent=s,s=>document.getElementById('status').textContent=s.won?'You did it!':'Round ended. Try again.');};<\/script>`;
		download("pocket-arcade-game.html", html, "text/html");
		$("share-status").textContent =
			"Standalone game downloaded. Open the file to play offline.";
	} catch (e) {
		showError($("share-status"), e);
	}
};
function savedList() {
	$("saved").replaceChildren();
	for (const s of saved) {
		const b = document.createElement("button");
		b.textContent = s.title;
		b.onclick = () => {
			try {
				design = validateDesign(s);
				render("Saved design");
			} catch (e) {
				showError($("status"), e);
			}
		};
		$("saved").append(b);
	}
}
$("save").onclick = () => {
	try {
		saved = [
			design,
			...saved.filter((s) => JSON.stringify(s) !== JSON.stringify(design)),
		].slice(0, 12);
		store("pocket-arcade-designs", saved);
		savedList();
		$("share-status").textContent = "Design saved on this device.";
	} catch (e) {
		showError($("share-status"), e);
	}
};
try {
	const encoded = new URLSearchParams(location.hash.slice(1)).get("game");
	if (encoded) {
		design = decodeDesign(encoded);
		document.body.classList.add("play-only");
		render("Shared game");
	} else render("Sample game");
} catch (e) {
	render("Sample game");
	showError($("status"), e);
}
savedList();
window.addEventListener("pagehide", () => game?.destroy());

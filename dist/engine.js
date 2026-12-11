export function newState(spec) {
	return {
		x: 450,
		y: 430,
		score: 0,
		lives: 3,
		time: 0,
		spawn: 0,
		seed: spec.seed,
		items: [],
		over: false,
		won: false,
	};
}
export function advance(s, spec, input, dt) {
	if (s.over) return s;
	dt = Math.max(0, Math.min(0.05, dt));
	s.time += dt;
	const random = () => {
		s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
		return s.seed / 4294967296;
	};
	const spawn = (bad) => ({
		x: 30 + random() * 840,
		y: spec.mode === "collect" ? 60 + random() * 400 : -35,
		vx: spec.mode === "collect" ? (random() - 0.5) * 80 : 0,
		vy:
			spec.mode === "collect"
				? (random() - 0.5) * 80
				: 70 + random() * 90 + spec.hazards * 7,
		bad,
		r: 23,
	});
	if (input.point) {
		const dx = input.point.x - s.x,
			dy = input.point.y - s.y,
			d = Math.hypot(dx, dy);
		if (d > 2) {
			s.x += (dx / d) * Math.min(d, spec.speed * dt);
			s.y += (dy / d) * Math.min(d, spec.speed * dt);
		}
	} else {
		let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0),
			dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
		const n = Math.hypot(dx, dy) || 1;
		s.x += (dx / n) * spec.speed * dt;
		s.y += (dy / n) * spec.speed * dt;
	}
	s.x = Math.max(24, Math.min(876, s.x));
	s.y = Math.max(50, Math.min(516, s.y));
	if (spec.mode === "collect") {
		if (!s.items.some((i) => !i.bad)) s.items.push(spawn(false));
		while (s.items.filter((i) => i.bad).length < spec.hazards)
			s.items.push(spawn(true));
	} else {
		s.spawn -= dt;
		if (s.spawn <= 0) {
			s.spawn = spec.mode === "dodge" ? 0.55 : 0.7;
			s.items.push(
				spawn(spec.mode === "dodge" || random() < spec.hazards / 10),
			);
		}
	}
	s.items = s.items.filter((item) => {
		if (s.over) return true;
		item.x += item.vx * dt;
		item.y += item.vy * dt;
		if (spec.mode === "collect") {
			if (item.x < 24 || item.x > 876) item.vx *= -1;
			if (item.y < 55 || item.y > 510) item.vy *= -1;
		}
		if (Math.hypot(item.x - s.x, item.y - s.y) < item.r + 18) {
			if (item.bad) {
				s.lives--;
				if (s.lives <= 0) {
					s.over = true;
					s.won = false;
				}
			} else {
				s.score++;
				if (s.score >= spec.target && spec.mode !== "dodge") {
					s.over = true;
					s.won = true;
				}
			}
			return false;
		}
		return item.y < 590;
	});
	if (!s.over && s.time >= spec.seconds) {
		s.over = true;
		s.won = spec.mode === "dodge" && s.lives > 0;
	}
	return s;
}
export function startGame(canvas, spec, onStatus = () => {}, onEnd = () => {}) {
	const ctx = canvas.getContext("2d"),
		input = {},
		state = newState(spec);
	let raf = 0,
		last = 0,
		paused = false,
		ended = false;
	canvas.width = 900;
	canvas.height = 540;
	const keys = {
		ArrowLeft: "left",
		a: "left",
		ArrowRight: "right",
		d: "right",
		ArrowUp: "up",
		w: "up",
		ArrowDown: "down",
		s: "down",
	};
	function key(e, down) {
		if (keys[e.key]) {
			e.preventDefault();
			input[keys[e.key]] = down;
			input.point = null;
		}
		if (down && e.key.toLowerCase() === "p") paused = !paused;
	}
	const kd = (e) => key(e, true),
		ku = (e) => key(e, false);
	canvas.addEventListener("keydown", kd);
	canvas.addEventListener("keyup", ku);
	const pointer = (e) => {
		const r = canvas.getBoundingClientRect();
		input.point = {
			x: ((e.clientX - r.left) * 900) / r.width,
			y: ((e.clientY - r.top) * 540) / r.height,
		};
	};
	const pd = (e) => {
		canvas.setPointerCapture(e.pointerId);
		canvas.focus();
		pointer(e);
	};
	const pm = (e) => {
		if (e.buttons || e.pointerType === "touch") pointer(e);
	};
	const pu = () => {
		input.point = null;
	};
	canvas.addEventListener("pointerdown", pd);
	canvas.addEventListener("pointermove", pm);
	canvas.addEventListener("pointerup", pu);
	canvas.addEventListener("pointercancel", pu);
	const blur = () => {
		for (const k of Object.keys(input)) delete input[k];
		paused = true;
	};
	window.addEventListener("blur", blur);
	function draw() {
		ctx.fillStyle = spec.background;
		ctx.fillRect(0, 0, 900, 540);
		ctx.strokeStyle = "#ffffff14";
		ctx.lineWidth = 1;
		for (let x = 0; x <= 900; x += 45) {
			ctx.beginPath();
			ctx.moveTo(x, 40);
			ctx.lineTo(x, 540);
			ctx.stroke();
		}
		for (let y = 45; y <= 540; y += 45) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(900, y);
			ctx.stroke();
		}
		ctx.fillStyle = spec.accent;
		ctx.font = "600 20px system-ui";
		ctx.textAlign = "left";
		ctx.fillText(
			`${spec.mode === "dodge" ? "Survive" : `Score ${state.score}/${spec.target}`}  ·  ♥ ${state.lives}`,
			20,
			30,
		);
		ctx.textAlign = "right";
		ctx.fillText(
			`${Math.max(0, Math.ceil(spec.seconds - state.time))}s`,
			880,
			30,
		);
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.font = "42px system-ui";
		for (const i of state.items)
			ctx.fillText(i.bad ? spec.hazard : spec.collectible, i.x, i.y);
		ctx.font = "46px system-ui";
		ctx.fillText(spec.player, state.x, state.y);
		if (paused && !state.over) {
			ctx.fillStyle = "#0009";
			ctx.fillRect(0, 0, 900, 540);
			ctx.fillStyle = "#fff";
			ctx.font = "28px system-ui";
			ctx.fillText("Paused — press P or Resume", 450, 270);
		}
	}
	function frame(t) {
		const dt = last ? (t - last) / 1000 : 0;
		last = t;
		if (!paused) advance(state, spec, input, dt);
		draw();
		onStatus(
			paused
				? "Paused"
				: `${state.score} points · ${state.lives} lives · ${Math.max(0, Math.ceil(spec.seconds - state.time))}s`,
		);
		if (state.over) {
			if (!ended) {
				ended = true;
				onEnd(state);
			}
			return;
		}
		raf = requestAnimationFrame(frame);
	}
	raf = requestAnimationFrame(frame);
	canvas.focus();
	return {
		pause() {
			paused = !paused;
			return paused;
		},
		destroy() {
			cancelAnimationFrame(raf);
			canvas.removeEventListener("keydown", kd);
			canvas.removeEventListener("keyup", ku);
			canvas.removeEventListener("pointerdown", pd);
			canvas.removeEventListener("pointermove", pm);
			canvas.removeEventListener("pointerup", pu);
			canvas.removeEventListener("pointercancel", pu);
			window.removeEventListener("blur", blur);
		},
	};
}

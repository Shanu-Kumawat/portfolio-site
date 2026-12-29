// Sample a space curve and project transverse sections, back to front.
(() => {
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const { sin, cos, PI, hypot } = Math;
  const tau = 2 * PI;
  const forms = [
    [
      "Trefoil",
      (t) => [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.16 * sin(3 * t), 0.83 + 0.09 * cos(3 * t)],
    ],
    ["Orbit", (t) => [2.48 * cos(t), 1.94 * sin(t), 1.23 * sin(3 * t), 1 + 0.36 * sin(4 * t)]],
    [
      "Cinquefoil",
      (t) => [2.3 * cos(2 * t) + 0.95 * cos(3 * t), 2.3 * sin(2 * t) - 0.95 * sin(3 * t), sin(5 * t), 0.52],
    ],
  ];
  const count = 420;
  const curves = forms.map(([, fn]) => Array.from({ length: count }, (_, i) => fn((i * tau) / count)));
  forms.push(["Bayer sphere"]);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sphere(w, h) {
    const step = Math.max(2, Math.round(h / 168)),
      radius = 0.394 * h;
    ctx.fillStyle = ink;
    const a = phase + yaw,
      b = phase * 0.63 + pitch;
    const ca = cos(a),
      sa = sin(a),
      cb = cos(b),
      sb = sin(b);
    for (let j = 0; j < h / step; j++) {
      const y = ((j + 0.5) * step - h / 2) / radius;
      for (let i = 0; i < w / step; i++) {
        const x = ((i + 0.5) * step - w / 2) / radius;
        const r = x * x + y * y;
        let light = 0;
        if (r < 1) {
          const z = Math.sqrt(1 - r),
            u = x * ca - z * sa,
            v = x * sa + z * ca;
          const wave = sin(u * 6.5 + phase) * cos((y * cb - v * sb) * 5.2 - phase);
          light =
            0.64 * Math.max(0, 0.48 * x - 0.36 * y + 0.8 * z) +
            0.12 * (1 + sin((y * sb + v * cb) * 9 + wave * 1.9)) +
            0.26 * (1 - z) ** 2.4;
        } else if (r < 1.42) light = 0.22 * ((1.42 - r) / 0.42) ** 2;
        if (light > 0.001 && light ** 1.1 > bayer[(j % 4) * 4 + (i % 4)] / 16)
          ctx.fillRect(i * step, j * step, step, step);
      }
    }
  }
  const sections = curves[0].map(() => ({}));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pause = document.querySelector("#pause");
  const caption = document.querySelector("#caption");
  let index = 0,
    phase = 0,
    yaw = 0,
    pitch = 0,
    targetX = 0,
    targetY = 0;
  let visible = true,
    paused = motion.matches,
    frame = 0,
    last = 0;
  let ink, paper;

  function draw() {
    const { width: w, height: h } = canvas;
    ctx.resetTransform();
    ctx.clearRect(0, 0, w, h);
    if (index === curves.length) return sphere(w, h);
    const scale = Math.min(w / 8.05, h / 7.65);
    const a = 0.22 + sin(phase) * 0.36 + yaw,
      b = 0.29 * cos(0.73 * phase) + pitch;
    const c = 0.26 + 0.31 * sin(0.81 * phase);
    const ca = cos(a),
      sa = sin(a),
      cb = cos(b),
      sb = sin(b),
      cc = cos(c),
      sc = sin(c);
    for (let i = 0; i < count; i++) {
      const [x, y, z, r] = curves[index][i],
        p = sections[i];
      const u = x * ca - z * sa,
        v = x * sa + z * ca,
        j = y * cb - v * sb;
      p.x = u * cc - j * sc;
      p.y = u * sc + j * cc;
      p.z = y * sb + v * cb;
      p.r = r * (1 + 0.044 * sin(phase * 3 + (tau * i * 6) / count));
    }
    // Center the silhouette even when the tilt changes.
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    sections.forEach((p, i) => {
      const q = sections[(i + 1) % count],
        m = sections[(i + count - 1) % count];
      const dx = q.x - m.x,
        dy = q.y - m.y,
        dz = q.z - m.z;
      p.angle = Math.atan2(dy, dx);
      p.flat = Math.abs(dz) / hypot(dx, dy, dz);
      p.spacing = hypot(dx, dy) / 2;
      left = Math.min(left, p.x - p.r);
      right = Math.max(right, p.x + p.r);
      top = Math.min(top, p.y - p.r);
      bottom = Math.max(bottom, p.y + p.r);
    });
    const zoom = Math.min(scale, (h * 0.96) / (bottom - top));
    ctx.translate(w / 2 - ((left + right) * zoom) / 2, h / 2 - ((top + bottom) * zoom) / 2);
    ctx.scale(zoom, zoom);
    ctx.fillStyle = paper;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.014;
    for (const p of sections.slice().sort((a, b) => a.z - b.z)) {
      // At tangent reversals, edge-on disks leave gaps in the silhouette.
      if (p.flat * p.r < p.spacing * 1.3) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillRect(-p.spacing * 0.72, -p.r, p.spacing * 1.44, p.r * 2);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * p.flat, p.r, p.angle, 0, tau);
      ctx.fill();
      ctx.globalAlpha = 0.68 + 0.28 * sin(p.angle - 0.6);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || paused) return;
    if (now - last >= 32) {
      phase += Math.min(now - last, 64) * 0.00042;
      last = now;
      yaw += (targetX - yaw) * 0.12;
      pitch += (targetY - pitch) * 0.12;
      draw();
    }
    start();
  }
  function start() {
    if (!frame && visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function refresh() {
    const style = getComputedStyle(document.body);
    ink = style.color;
    paper = style.backgroundColor;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw();
  }
  function show(step) {
    index = (index + step + forms.length) % forms.length;
    caption.textContent = `Fig. 0${index + 1} / ${forms[index][0]}`;
    canvas.setAttribute("aria-label", `${forms[index][0]} sculpture`);
    if (step && !motion.matches)
      canvas.animate(
        [
          { opacity: 0.1, transform: "scale(.94)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 400, easing: "ease-out" },
      );
    draw();
  }
  function setPaused(value) {
    paused = value;
    pause.toggleAttribute("data-paused", paused);
    pause.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    start();
  }
  canvas.onpointermove = (e) => {
    if (paused || motion.matches) return;
    targetX = (e.offsetX / canvas.clientWidth - 0.5) * (e.buttons ? 2 : 0.65);
    targetY = (e.offsetY / canvas.clientHeight - 0.5) * 0.85;
  };
  canvas.onpointerleave = () => {
    targetX = targetY = 0;
  };
  document.querySelector("#prev").onclick = () => show(-1);
  document.querySelector("#next").onclick = () => show(1);
  pause.onclick = () => setPaused(!paused);
  motion.onchange = () => setPaused(motion.matches);
  document.addEventListener("visibilitychange", start);
  new ResizeObserver(refresh).observe(canvas);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  }).observe(canvas);
  refresh();
  show(0);
  setPaused(paused);
})();

// A deformed annulus, sampled in its own coordinate system. The incision
// lines follow the material when the silhouette bends.
(() => {
  const canvas = document.querySelector("#surface");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cover = canvas.closest(".cover");
  const home = canvas.parentElement;
  const ending = document.querySelector(".return-art");
  const root = document.documentElement;
  const lab = document.querySelector("#parameters");
  const contrast = matchMedia("(forced-colors: active)");
  if (navigator.connection?.saveData) return;
  // Touch screens start on the printed frame. Native scrolling and taps
  // wake the renderer without intercepting gestures or delaying first paint.
  if (!lab && matchMedia("(pointer: coarse)").matches) {
    const wake = () => {
      removeEventListener("pointerdown", wake);
      removeEventListener("scroll", wake);
      requestAnimationFrame(start);
    };
    addEventListener("pointerdown", wake, { passive: true });
    addEventListener("scroll", wake, { passive: true });
  } else start();

  function start() {
    if (!lab && (motion.matches || contrast.matches || root.hasAttribute("data-paused"))) {
      const resume = () => {
        document.removeEventListener("motionchange", resume);
        contrast.removeEventListener("change", resume);
        start();
      };
      document.addEventListener("motionchange", resume);
      contrast.addEventListener("change", resume);
      return;
    }
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const vertex = `#version 300 es
    precision highp float;
    uniform vec3 view;
    uniform vec3 touch;
    uniform float phase;
    uniform float warp;
    out vec3 normal;
    out vec3 point;
    out vec2 uv;
    mat2 rotate(float a) {
      return mat2(cos(a),sin(a),-sin(a),cos(a));
    }
    vec3 surface(float u, float v) {
      float t=view.z;
      float turn=v+1.5*u+.5*sin(u+t);
      float a=cos(turn);
      float b=sin(turn);
      float r=.49+.085*sin(3.*u+.6+t)+.045*cos(5.*u+t)+.019*sin(4.*u+phase);
      vec2 section=rotate(-1.5*u+.35*warp*sin(u*3.+t))*vec2(r*1.32*a,r*.61*b);
      float radius=.96+.135*cos(3.*u+.6)+section.x;
      vec3 p=vec3(radius*vec2(cos(u),sin(u)),section.y+.46*warp*sin(2.*u+.3+t));
      p.yz=rotate(.62+view.y)*p.yz;
      p.xz=rotate(.32+view.x)*p.xz;
      p.xy=rotate(.62+.28*t)*p.xy;
      vec2 d=touch.xy-p.xy;
      float pull=touch.z*exp(-3.6*dot(d,d));
      p.xy+=d*.18*pull;
      p.z+=.16*pull;
      return p;
    }
    void main(){
      uv=vec2(gl_VertexID%321,gl_VertexID/321)/vec2(320.,144.);
      vec2 q=6.2831853*uv;
      point=surface(q.x,q.y);
      vec3 U=surface(q.x+.002,q.y)-point;
      vec3 V=surface(q.x,q.y+.002)-point;
      normal=normalize(cross(U,V));
      gl_Position=vec4(point.xy*.535,point.z*-.4,1.);
    }`;
    const fragment = `#version 300 es
    precision highp float;
    in vec3 normal;
    in vec3 point;
    in vec2 uv;
    uniform vec3 view;
    uniform float phase;
    uniform float grainAmount;
    uniform bool wire;
    out vec4 color;
    float noise(vec2 xy) {
      vec3 p=fract(xy.xyx*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    void main(){
      vec3 n=normalize(normal);
      if(n.z<0.) n=-n;
      if(wire){
        // Display every fourth grid line, with derivative-based stroke width.
        vec2 grid=uv*vec2(80.,36.);
        vec2 d=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.0001));
        float line=1.-smoothstep(.15,1.05,min(d.x,d.y));
        color=vec4(vec3(.0392+line*(.32+.60*n.z)),1.);
        return;
      }
      vec3 light=normalize(vec3(-.72+view.x+.11*sin(phase),.85+view.y+.08*sin(phase*.67),.5));
      float diff=max(0.,dot(n,light));
      float spec=max(0.,dot(n,normalize(light+vec3(0,0,1))));
      float rim=pow(1.-n.z,2.);
      float bands=uv.y*92.+uv.x*18.;
      float grooves=cos(6.2831853*bands);
      float fade=1.-smoothstep(.25,.87,fwidth(bands));
      float ink=.04+.74*pow(diff,1.5)+.44*pow(spec,17.)+.39*rim+.095*pow(rim,4.);
      ink*=.76+.24*point.z;
      ink+=fade*(.22*grooves-.15*pow(abs(grooves),8.))*(.25+ink);
      float grain=noise(gl_FragCoord.xy);
      float dots=step(grain,clamp(ink,0.,1.));
      float value=mix(clamp(ink,0.,1.),dots,grainAmount);
      color=vec4(vec3(.0392+.94*value),1.);
    }`;

    const indices = [];
    for (let j = 0; j < 144; j++) {
      for (let i = 0; i <= 320; i++) indices.push(j * 321 + i, (j + 1) * 321 + i);
      indices.push(65535);
    }
    let program, buffer, view, touch, phase, wire, warp, grain;
    function initialize() {
      program = gl.createProgram();
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.warn(gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          gl.deleteProgram(program);
          return;
        }
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return false;
      }
      gl.useProgram(program);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(10 / 255, 10 / 255, 10 / 255, 1);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      view = gl.getUniformLocation(program, "view");
      touch = gl.getUniformLocation(program, "touch");
      phase = gl.getUniformLocation(program, "phase");
      wire = gl.getUniformLocation(program, "wire");
      warp = gl.getUniformLocation(program, "warp");
      grain = gl.getUniformLocation(program, "grainAmount");
      gl.uniform1f(warp, 1);
      gl.uniform1f(grain, 0.5);
      gl.viewport(0, 0, canvas.width, canvas.height);
      return true;
    }
    let ready = initialize();
    if (!ready) return;
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      ready = false;
      canvas.style.opacity = 0;
      refresh();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      ready = initialize();
      refresh();
    });
    addEventListener("pagehide", (event) => {
      if (event.persisted || !ready) return;
      ready = false;
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    });
    let refresh;
    function draw(x, y, t) {
      gl.uniform1i(wire, root.hasAttribute("data-wire") ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(view, x, y, t);
      gl.drawElements(gl.TRIANGLE_STRIP, indices.length, gl.UNSIGNED_SHORT, 0);
    }
    // The explanation page takes still readings of the same shader. It never
    // starts the animation loop, including with reduced motion enabled.
    if (lab) {
      const inputs = [...lab.querySelectorAll("input")];
      function sample() {
        if (!ready) return;
        const side = Math.min(1600, Math.round(canvas.clientWidth * devicePixelRatio));
        if (canvas.width !== side) {
          canvas.width = canvas.height = side;
          gl.viewport(0, 0, side, side);
        }
        for (const input of inputs) {
          input.nextElementSibling.value = input.value + "%";
          input.setAttribute("aria-valuetext", input.value + "%");
        }
        gl.uniform1f(warp, lab.elements.warp.valueAsNumber / 100);
        gl.uniform1f(grain, lab.elements.grain.valueAsNumber / 100);
        draw(0.6, -0.72, 1.3);
        canvas.style.opacity = 1;
      }
      refresh = () => {
        lab.hidden = !ready;
        document.querySelector("#fallback").hidden = !!ready;
        sample();
      };
      lab.addEventListener("input", sample);
      lab.addEventListener("reset", () => requestAnimationFrame(sample));
      document.addEventListener("surfacechange", sample);
      new ResizeObserver(sample).observe(canvas);
      refresh();
      return;
    }
    let x = 0,
      y = 0,
      scroll = 0,
      px = 0,
      py = 0,
      strength = 0,
      clock = 0;
    let targetX = 0,
      targetY = 0,
      targetScroll = 0,
      pointerX = 0,
      pointerY = 0,
      inside = false;
    let frame = 0,
      last = 0,
      active = null,
      resolution = 1,
      slowFrames = 0,
      fastFrames = 0,
      dirty = true;
    const paused = () => motion.matches || root.hasAttribute("data-paused");
    const running = () => ready && active && !paused() && !document.hidden && !contrast.matches;
    function sync() {
      if (motion.matches || !ready || contrast.matches) canvas.style.opacity = 0;
      if (!running() && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      last = 0;
      request();
    }
    function resize() {
      if (!running()) return;
      dirty = false;
      const side = Math.floor(
        Math.min(1860, canvas.clientWidth * Math.min(devicePixelRatio, 1.6)) * resolution,
      );
      if (canvas.width !== side) {
        canvas.width = canvas.height = side;
        gl.viewport(0, 0, side, side);
      }
    }
    function request() {
      if (!frame && running()) frame = requestAnimationFrame(render);
    }
    function render(now) {
      frame = 0;
      if (!running()) return;
      const delta = last ? now - last : 16;
      const moving =
        Math.abs(targetX - x) +
          Math.abs(targetY - y) +
          Math.abs(targetScroll - scroll) +
          Math.abs(strength - Number(inside)) >
        0.002;
      if (last && !moving && delta < 40) {
        request();
        return;
      }
      slowFrames = delta > (moving ? 40 : 72) ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      fastFrames = delta < (moving ? 22 : 55) ? fastFrames + 1 : 0;
      if ((slowFrames >= 5 && resolution > 0.61) || (fastFrames >= 150 && resolution < 1)) {
        resolution = Math.max(0.6, Math.min(1, resolution + (slowFrames >= 5 ? -0.1 : 0.05)));
        slowFrames = fastFrames = 0;
        dirty = true;
      }
      if (dirty) resize();
      last = now;
      const dt = Math.min(delta, 100);
      clock += dt * 0.000215;
      const ease = 1 - Math.exp(-dt / 175);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      scroll += (targetScroll - scroll) * ease;
      px += (pointerX - px) * ease;
      py += (pointerY - py) * ease;
      strength += (Number(inside) - strength) * ease;
      gl.uniform3f(touch, px, py, strength * (1 + Math.min(0.6, Math.hypot(px - pointerX, py - pointerY))));
      gl.uniform1f(phase, clock);
      const drift = Math.sin(clock * 0.78);
      draw(
        0.6 + x - scroll * 0.58 + 0.085 * drift,
        -0.72 + y + scroll * 0.8 + 0.06 * Math.sin(clock),
        1.3 + scroll * 1.15 + x * 0.32 + 0.15 * drift,
      );
      canvas.style.opacity = 1;
      request();
    }
    function trackScroll() {
      if (!active) return;
      targetScroll =
        active === home
          ? Math.min(1, Math.max(0, scrollY / cover.offsetHeight))
          : Math.max(0, ending.getBoundingClientRect().top / innerHeight) * 0.26;
      request();
    }
    function reset() {
      inside = false;
      targetX = targetY = 0;
    }
    for (const section of [cover, ending.parentElement]) {
      function point(e) {
        if (!running() || !e.isPrimary) return;
        const r = canvas.getBoundingClientRect();
        const sign = active === home ? 1 : -1;
        inside = true;
        pointerX = (sign * ((e.clientX - r.left) / r.width - 0.5) * 2) / 0.535;
        pointerY = ((0.5 - (e.clientY - r.top) / r.height) * 2) / 0.535;
        targetX = sign * (e.clientX / innerWidth - 0.5) * 0.55;
        targetY = (e.clientY / innerHeight - 0.5) * 0.45;
      }
      section.addEventListener("pointermove", point, { passive: true });
      section.addEventListener("pointerdown", point, { passive: true });
      section.addEventListener("pointercancel", reset);
      section.addEventListener("pointerup", (e) => {
        if (e.pointerType === "touch") reset();
      });
      section.addEventListener("pointerleave", reset);
    }
    addEventListener("scroll", trackScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("surfacechange", () => {
      if (!running()) canvas.style.opacity = 0;
      else {
        last = 0;
        request();
      }
    });
    contrast.addEventListener("change", sync);
    document.addEventListener("motionchange", sync);
    refresh = sync;
    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        active = visible.has(cover) ? home : visible.has(ending) ? ending : null;
        reset();
        if (active && canvas.parentElement !== active) {
          canvas.style.opacity = 0;
          active.append(canvas);
          x = y = strength = 0;
          dirty = true;
        }
        trackScroll();
        scroll = targetScroll;
        sync();
      },
      { rootMargin: "-1px 0px", threshold: 0.001 },
    );
    new ResizeObserver(() => {
      dirty = true;
    }).observe(canvas);
    observer.observe(cover);
    observer.observe(ending);
    sync();
  }
})();

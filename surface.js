// A deformed annulus, sampled in its own coordinate system. The incision
// lines follow the material when the silhouette bends.
(() => {
  const canvas = document.querySelector("#surface");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cover = canvas.closest(".cover");
  if (motion.matches || navigator.connection?.saveData) return;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const vertex = `#version 300 es
    precision highp float;
    uniform vec3 view;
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
      float r=.49+.085*sin(3.*u+.6+t)+.045*cos(5.*u+t);
      vec2 section=rotate(-1.5*u+.35*sin(u*3.+t))*vec2(r*1.32*a,r*.61*b);
      float radius=.96+.135*cos(3.*u+.6)+section.x;
      vec3 p=vec3(radius*vec2(cos(u),sin(u)),section.y+.46*sin(2.*u+.3+t));
      p.yz=rotate(.62+view.y)*p.yz;
      p.xz=rotate(.32+view.x)*p.xz;
      p.xy=rotate(.62+.28*t)*p.xy;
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
    out vec4 color;
    float noise(vec2 xy) {
      vec3 p=fract(xy.xyx*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    void main(){
      vec3 n=normalize(normal);
      if(n.z<0.) n=-n;
      vec3 light=normalize(vec3(-.72+view.x,.85+view.y,.5));
      float diff=max(0.,dot(n,light));
      float spec=max(0.,dot(n,normalize(light+vec3(0,0,1))));
      float rim=pow(1.-n.z,2.);
      float bands=uv.y*92.+uv.x*18.;
      float grooves=cos(6.2831853*bands);
      float fade=1.-smoothstep(.25,.87,fwidth(bands));
      float ink=.045+.74*pow(diff,1.5)+.44*pow(spec,17.)+.39*rim;
      ink*=.76+.24*point.z;
      ink+=fade*(.22*grooves-.15*pow(abs(grooves),8.))*(.25+ink);
      float grain=noise(gl_FragCoord.xy);
      float dots=step(grain,clamp(ink,0.,1.));
      float value=mix(clamp(ink,0.,1.),dots,.50);
      color=vec4(vec3(.0392+.94*value),1.);
    }`;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));
      return;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(10 / 255, 10 / 255, 10 / 255, 1);
  const indices = [];
  for (let j = 0; j < 144; j++) {
    for (let i = 0; i <= 320; i++) indices.push(j * 321 + i, (j + 1) * 321 + i);
    indices.push(65535);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  const view = gl.getUniformLocation(program, "view");
  function draw(x, y, t) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(view, x, y, t);
    gl.drawElements(gl.TRIANGLE_STRIP, indices.length, gl.UNSIGNED_SHORT, 0);
  }
  // Let the edges settle after input. Once still, the GPU has no work.
  let x = 0,
    y = 0,
    scroll = 0,
    targetX = 0,
    targetY = 0,
    targetScroll = 0;
  let frame = 0,
    last = 0,
    visible = false,
    resolution = 1;
  function resize() {
    const side = Math.min(
      1860,
      Math.floor(canvas.clientWidth * Math.min(devicePixelRatio, 1.6) * resolution),
    );
    if (canvas.width !== side) {
      canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
    }
    request();
  }
  function request() {
    if (!frame && visible && !motion.matches && !document.hidden && !gl.isContextLost())
      frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!visible || motion.matches || document.hidden || gl.isContextLost()) return;
    const delta = now - last;
    last = now;
    if (delta > 52 && delta < 140 && resolution > 0.65) {
      resolution -= 0.08;
      resize();
    }
    const ease = 1 - Math.exp(-Math.min(delta, 45) / 175);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    scroll += (targetScroll - scroll) * ease;
    draw(0.6 + x - scroll * 0.58, -0.72 + y + scroll * 0.8, 1.3 + scroll * 1.15 + x * 0.32);
    canvas.style.opacity = 1;
    if (Math.abs(x - targetX) + Math.abs(y - targetY) + Math.abs(scroll - targetScroll) > 0.0005) request();
  }
  function trackScroll() {
    targetScroll = Math.min(1, Math.max(0, scrollY / cover.offsetHeight));
    request();
  }
  cover.addEventListener("pointermove", (e) => {
    if (motion.matches || e.pointerType === "touch") return;
    targetX = (e.clientX / innerWidth - 0.5) * 0.64;
    targetY = (e.clientY / cover.offsetHeight - 0.5) * 0.54;
    request();
  });
  cover.addEventListener("pointerleave", () => {
    targetX = targetY = 0;
    request();
  });
  addEventListener("scroll", trackScroll, { passive: true });
  document.addEventListener("visibilitychange", request);
  motion.addEventListener("change", () => {
    canvas.style.opacity = 0;
    request();
  });
  canvas.addEventListener("webglcontextlost", () => {
    canvas.style.opacity = 0;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) trackScroll();
  }).observe(cover);
  new ResizeObserver(resize).observe(canvas);
  resize();
})();

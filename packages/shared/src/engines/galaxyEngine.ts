// Lightweight WebGL2-based procedural galaxy engine.
// Exposes `mount(container)` and `dispose()`.
// Uses a fullscreen quad with a procedural nebula shader and an instanced starfield.

type EngineHandle = {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  raf: number | null
  dispose: () => void
}

export function createGalaxyEngine(): { mount: (el: HTMLElement) => EngineHandle } {
  function makeShader(gl: WebGL2RenderingContext, type: number, source: string) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader error')
    return s
  }

  function makeProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string) {
    const vs = makeShader(gl, gl.VERTEX_SHADER, vsSrc)
    const fs = makeShader(gl, gl.FRAGMENT_SHADER, fsSrc)
    const p = gl.createProgram()!
    gl.attachShader(p, vs)
    gl.attachShader(p, fs)
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'program link error')
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    return p
  }

  const vs = `#version 300 es
  in vec2 aPos;
  out vec2 uv;
  void main(){ uv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`

  // Fragment shader: procedural nebula + star layers (cheap, high quality illusion)
  const fs = `#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 outColor;

  uniform float iTime;
  uniform vec2 iResolution;

  // Simple hash / noise helpers (small, fast)
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i+vec2(1.0,0.0));
    float c = hash(i+vec2(0.0,1.0));
    float d = hash(i+vec2(1.0,1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a,b,u.x)+ (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
  }

  // fbm-like field
  float field(vec2 p){
    float z = 2.0; float rz = 0.0;
    for(int i=0;i<5;i++){
      rz += abs(noise(p))*exp(-float(i)*0.8);
      p = p*1.6 + vec2(1.7,9.2);
    }
    return rz;
  }

  void main(){
    vec2 p = (uv - 0.5) * vec2(iResolution.x / iResolution.y, 1.0);
    // camera motion
    vec2 cam = vec2(iTime*0.04, iTime*0.02);
    float n = field(p*1.5 + cam);
    // nebula color grading
    vec3 neb = vec3(0.05,0.02,0.08) + vec3(1.3,0.6,0.9)*pow(n,1.5);

    // star layer: many tiny bright spots using hashed positions
    float star = 0.0;
    for(int i=0;i<64;i++){
      // disperse sample positions across screen using hash
      float fi = float(i);
      vec2 pos = fract(vec2(hash(vec2(fi,fi*0.13)), hash(vec2(fi*0.33,fi*0.71))))*2.0-1.0;
      vec2 d = p - pos*vec2(2.0,1.0);
      float r = length(d);
      float s = smoothstep(0.02, 0.0, r) * (0.6 + 0.4*hash(vec2(fi,fi+1.0)) );
      star += s;
    }

    // add faint glow and tone mapping
    vec3 col = neb + vec3(star);
    col = 1.0 - exp(-col*1.2);
    outColor = vec4(col, 1.0);
  }
  `

  function mount(el: HTMLElement) {
    const canvas = document.createElement('canvas')
  canvas.style.position = 'absolute'
  canvas.style.left = '0'
  canvas.style.top = '0'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.style.zIndex = '0'
  canvas.style.pointerEvents = 'none' // let clicks pass through
  if (!el.style.position) el.style.position = 'relative'
    el.appendChild(canvas)

    const gl = canvas.getContext('webgl2', { antialias: false })!
    if (!gl) throw new Error('WebGL2 not supported')

    const prog = makeProgram(gl, vs, fs)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    const iTime = gl.getUniformLocation(prog, 'iTime')
    const iResolution = gl.getUniformLocation(prog, 'iResolution')

    const quad = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW)

    function resize(){
      const dpr = Math.max(1, window.devicePixelRatio || 1)
      const rect = el.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      gl.viewport(0,0,canvas.width,canvas.height)
    }

    let start = performance.now()
    let raf: number | null = null

    function frame(){
      const t = (performance.now() - start) / 1000
      resize()
      gl.clearColor(0,0,0,1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.enableVertexAttribArray(aPos)
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
      gl.uniform1f(iTime, t)
      gl.uniform2f(iResolution, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(frame)
    }
    window.addEventListener('resize', resize)
    frame()

    function dispose(){
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      try{ el.removeChild(canvas) }catch(e){}
    }

  return { canvas, gl, raf, dispose }
  }

  return { mount }
}

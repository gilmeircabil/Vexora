import React, { useEffect, useRef } from 'react';

export interface FluidSmokeProps {
  /** 1-4 smoke colors; first = dense core, second = wisps */
  colors?: string[];
  /** Background color behind the smoke */
  bg?: string;
  /** 0-1: 0 = smoke over the section's own background */
  bgAlpha?: number;
  /** 0.05-2: evolution speed */
  speed?: number;
  /** 0.5-4: plume size; lower = huge slow billows */
  scale?: number;
  /** 0-2: fluid distortion; higher = stringy marbled curls */
  warp?: number;
  /** -1 to 1: vertical drift; positive = rising, negative = sinking */
  rise?: number;
  /** 0-1: rotational vortex motion */
  swirl?: number;
  /** 0.5-2.5: density separation; higher = defined plumes */
  contrast?: number;
  /** 0.2-1: how much area the smoke fills */
  softness?: number;
  /** 0-1: cursor stir vortex strength; 0 = off */
  mouse?: number;
  className?: string;
}

export const DEFAULT_SMOKE_CONFIG: Required<Omit<FluidSmokeProps, 'className'>> = {
  colors: ['#0B1F26', '#00FFFF', '#FF00FF', '#FF0000'],
  bg: '#0A0A0A',
  bgAlpha: 0,
  speed: 0.18,
  scale: 1.65,
  warp: 1.35,
  rise: 0.22,
  swirl: 0.35,
  contrast: 1.45,
  softness: 0.52,
  mouse: 0.45,
};

export function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec2 u_mouseVel;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform float u_colorCount;
uniform vec3 u_bg;
uniform float u_bgAlpha;
uniform float u_scale;
uniform float u_warp;
uniform float u_rise;
uniform float u_swirl;
uniform float u_contrast;
uniform float u_softness;
uniform float u_mouseStrength;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p * 2.02 + vec2(13.7, 7.1);
    a *= 0.5;
  }
  return v;
}

float smokeField(vec2 p, float t) {
  vec2 drift = vec2(0.0, -u_rise * t * 0.6);
  vec2 sp = p;
  if (u_swirl > 0.001) {
    float r = length(sp);
    sp = rot(u_swirl * 1.4 * exp(-r * 0.55) * sin(t * 0.35 + r)) * sp;
  }
  vec2 q = vec2(
    fbm(sp + drift + vec2(0.0, 0.0)),
    fbm(sp + drift + vec2(5.2, 1.3))
  );
  vec2 r = vec2(
    fbm(sp + u_warp * 1.4 * q + vec2(1.7, 9.2) + 0.15 * t),
    fbm(sp + u_warp * 1.4 * q + vec2(8.3, 2.8) - 0.12 * t)
  );
  return fbm(sp + u_warp * 1.6 * r + drift * 0.5);
}

vec3 samplePalette(float d) {
  vec3 col = mix(u_c0, u_c1, smoothstep(0.15, 0.65, d));
  if (u_colorCount > 2.5) {
    col = mix(col, u_c2, smoothstep(0.55, 0.85, d) * 0.65);
  }
  if (u_colorCount > 3.5) {
    col = mix(col, u_c3, smoothstep(0.72, 0.98, d) * 0.45);
  }
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * u_scale;

  // Soft cursor vortex stir
  if (u_mouseStrength > 0.001) {
    vec2 mp = (u_mouse - 0.5) * vec2(aspect, 1.0) * u_scale;
    vec2 diff = p - mp;
    float dist = length(diff);
    float influence = exp(-dist * dist * 2.4) * u_mouseStrength;
    float angle = influence * (1.8 + length(u_mouseVel) * 14.0);
    p = mp + rot(angle) * diff - u_mouseVel * influence * 0.9;
  }

  float t = u_time;
  float d = smokeField(p, t);
  // Subtle RGB chromatic edge separation matching the RGB Split interface
  float dRed = smokeField(p + vec2(0.025, 0.0), t);
  float dCyan = smokeField(p - vec2(0.025, 0.0), t);

  float low = mix(0.55, 0.12, clamp(u_softness, 0.2, 1.0));
  float mask = pow(clamp(smoothstep(low, 0.95, d), 0.0, 1.0), u_contrast);
  float fringeR = pow(clamp(smoothstep(low, 0.95, dRed), 0.0, 1.0), u_contrast);
  float fringeC = pow(clamp(smoothstep(low, 0.95, dCyan), 0.0, 1.0), u_contrast);

  vec3 smokeCol = samplePalette(mask);
  smokeCol.r += max(0.0, fringeR - mask) * 0.55;
  smokeCol.gb += max(0.0, fringeC - mask) * 0.45;

  float smokeAlpha = mask * 0.62;
  vec3 finalRgb = mix(u_bg, smokeCol, smokeAlpha);
  float finalAlpha = max(u_bgAlpha, smokeAlpha);

  gl_FragColor = vec4(finalRgb, finalAlpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const FluidSmokeBackground: React.FC<FluidSmokeProps> = ({
  colors = DEFAULT_SMOKE_CONFIG.colors,
  bg = DEFAULT_SMOKE_CONFIG.bg,
  bgAlpha = DEFAULT_SMOKE_CONFIG.bgAlpha,
  speed = DEFAULT_SMOKE_CONFIG.speed,
  scale = DEFAULT_SMOKE_CONFIG.scale,
  warp = DEFAULT_SMOKE_CONFIG.warp,
  rise = DEFAULT_SMOKE_CONFIG.rise,
  swirl = DEFAULT_SMOKE_CONFIG.swirl,
  contrast = DEFAULT_SMOKE_CONFIG.contrast,
  softness = DEFAULT_SMOKE_CONFIG.softness,
  mouse = DEFAULT_SMOKE_CONFIG.mouse,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        powerPreference: 'low-power',
      }) ||
        canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const loc = (name: string) => gl!.getUniformLocation(program, name);
    const uRes = loc('u_res');
    const uTime = loc('u_time');
    const uMouse = loc('u_mouse');
    const uMouseVel = loc('u_mouseVel');

    const palette = colors.length > 0 ? colors : DEFAULT_SMOKE_CONFIG.colors;
    const p0 = palette[0] ?? '#0B1F26';
    const p1 = palette[1] ?? p0;
    const p2 = palette[2] ?? p1;
    const p3 = palette[3] ?? p2;
    const c0 = hexToRgb01(p0);
    const c1 = hexToRgb01(p1);
    const c2 = hexToRgb01(p2);
    const c3 = hexToRgb01(p3);
    const bgRgb = hexToRgb01(bg);

    gl.uniform3fv(loc('u_c0'), c0);
    gl.uniform3fv(loc('u_c1'), c1);
    gl.uniform3fv(loc('u_c2'), c2);
    gl.uniform3fv(loc('u_c3'), c3);
    gl.uniform1f(loc('u_colorCount'), Math.min(4, Math.max(1, palette.length)));
    gl.uniform3fv(loc('u_bg'), bgRgb);
    gl.uniform1f(loc('u_bgAlpha'), bgAlpha);
    gl.uniform1f(loc('u_scale'), scale);
    gl.uniform1f(loc('u_warp'), warp);
    gl.uniform1f(loc('u_rise'), rise);
    gl.uniform1f(loc('u_swirl'), swirl);
    gl.uniform1f(loc('u_contrast'), contrast);
    gl.uniform1f(loc('u_softness'), softness);
    gl.uniform1f(loc('u_mouseStrength'), mouse);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(container.clientWidth * dpr));
      const h = Math.max(1, Math.floor(container.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl!.viewport(0, 0, w, h);
      }
    };
    resize();

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = true;
    let elapsed = 0;
    let lastTs = performance.now();

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    const vel = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (mouse <= 0) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1 - (e.clientY - rect.top) / rect.height;
      vel.x = (nx - targetMouse.x) * 0.6;
      vel.y = (ny - targetMouse.y) * 0.6;
      targetMouse.x = nx;
      targetMouse.y = ny;
    };

    const drawFrame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts;
      elapsed += dt * speed;

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.08;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.08;
      vel.x *= 0.9;
      vel.y *= 0.9;

      // Subtle scroll parallax offset blended into time evolution
      const scrollParallax = (typeof window !== 'undefined' ? window.scrollY : 0) * 0.00035;

      gl!.uniform2f(uRes, canvas.width, canvas.height);
      gl!.uniform1f(uTime, elapsed + scrollParallax);
      gl!.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl!.uniform2f(uMouseVel, vel.x, vel.y);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
    };

    const tick = (ts: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      drawFrame(ts);
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (prefersReducedMotion) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId && isVisible && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (isVisible) start();
          else stop();
        },
        { threshold: 0 },
      );
      observer.observe(container);
    }

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    start();

    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibility);
      gl?.deleteBuffer(buffer);
      gl?.deleteProgram(program);
      gl?.deleteShader(vert);
      gl?.deleteShader(frag);
    };
  }, [colors, bg, bgAlpha, speed, scale, warp, rise, swirl, contrast, softness, mouse]);

  return (
    <div
      ref={containerRef}
      data-testid="fluid-smoke-background"
      aria-hidden="true"
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-55 ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

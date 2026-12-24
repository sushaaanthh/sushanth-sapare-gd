import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { subscribeMouseMove } from '../lib/pointerTracker';

interface BranchPoint {
  x: number;
  y: number;
  hw: number;
}

interface FractureBranch {
  points: BranchPoint[];
}

interface FractureNode {
  x: number;
  y: number;
  arcLen: number;
  halfCavity: number;
  halfGold: number;
  jitterL: number;
  jitterR: number;
  born: number;
  life: number;
  branch: FractureBranch | null;
}

interface FractureStroke {
  nodes: FractureNode[];
  totalArc: number;
  lastBranchArc: number;
  seedOffset: number;
}

const MAX_TOTAL_NODES = 165;
const NODE_SPACING = 4.5;
const TRAIL_LIFE_MS = 1350;
const CHISEL_FOLLOW_SPEED = 38; // Responsive physical inertia with minimal lag
const TELEPORT_JUMP_DIST = 240;
const LIGHT_X = -0.7071; // Studio light from top-left (-45deg)
const LIGHT_Y = -0.7071;

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Smooth 1D value noise in [-1, 1] for continuous stone fracture edges
function smoothNoise1D(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash1(i) * 2 - 1;
  const b = hash1(i + 1) * 2 - 1;
  return a + (b - a) * u;
}

function fbm1D(x: number): number {
  return (
    smoothNoise1D(x) * 0.62 +
    smoothNoise1D(x * 2.17 + 13.7) * 0.28 +
    smoothNoise1D(x * 4.61 + 29.3) * 0.10
  );
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildBranchPoints(
  rootX: number,
  rootY: number,
  baseAngle: number,
  side: number,
  seed: number
): FractureBranch {
  const angle = baseAngle + side * (0.42 + hash1(seed + 1.3) * 0.36);
  const length = 13 + hash1(seed + 2.9) * 15;
  const steps = 5;
  const points: BranchPoint[] = [];

  let cx = rootX;
  let cy = rootY;
  let curAngle = angle;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (i > 0) {
      curAngle += smoothNoise1D(seed + i * 1.4) * 0.22;
      const stepLen = length / steps;
      cx += Math.cos(curAngle) * stepLen;
      cy += Math.sin(curAngle) * stepLen;
    }
    points.push({
      x: cx,
      y: cy,
      hw: (1 - t) * (1 - t * 0.35) * 0.85,
    });
  }

  return { points };
}

export const CustomCursor: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [isTouch, setIsTouch] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mouse = useRef({ x: -100, y: -100 });
  const outer = useRef({ x: -100, y: -100 });
  const isHovered = useRef(false);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    const checkTouch = () => {
      const touchEnabled =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        pointerQuery.matches;
      setIsTouch(touchEnabled);
    };
    checkTouch();
    pointerQuery.addEventListener('change', checkTouch);
    return () => pointerQuery.removeEventListener('change', checkTouch);
  }, []);

  useEffect(() => {
    if (isTouch) return;

    const injectStyles = () => {
      const styleId = 'custom-cursor-styles';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          @media (hover: hover) and (pointer: fine) {
            * {
              cursor: none !important;
            }
          }
        `;
        document.head.appendChild(style);
      }
    };
    injectStyles();

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resizeCanvas = () => {
      if (!canvas) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
    };
    resizeCanvas();

    const strokes: FractureStroke[] = [];
    let strokeCounter = 0;
    let hasTargetDoc = false;
    let targetDocX = 0;
    let targetDocY = 0;
    let chiselX = 0;
    let chiselY = 0;
    let chiselVx = 0;
    let chiselVy = 0;
    let lastTickTime = 0;
    let canvasDirty = false;
    let rafId: number | null = null;
    let cachedOccluders: HTMLElement[] = [];
    let lastOccluderScan = 0;

    const getOccluders = (): HTMLElement[] => {
      const now = performance.now();
      if (now - lastOccluderScan > 400 || cachedOccluders.length === 0) {
        cachedOccluders = Array.from(
          document.querySelectorAll<HTMLElement>('[data-kintsugi-occlude]')
        );
        lastOccluderScan = now;
      }
      return cachedOccluders;
    };

    const startNewStroke = (x: number, y: number, now: number) => {
      strokeCounter += 1;
      const seedOffset = strokeCounter * 41.7;
      strokes.push({
        nodes: [
          {
            x,
            y,
            arcLen: 0,
            halfCavity: 2.3,
            halfGold: 1.05,
            jitterL: fbm1D(seedOffset) * 0.7,
            jitterR: fbm1D(seedOffset + 19.4) * 0.7,
            born: now,
            life: TRAIL_LIFE_MS,
            branch: null,
          },
        ],
        totalArc: 0,
        lastBranchArc: 0,
        seedOffset,
      });
    };

    const totalNodeCount = () => {
      let sum = 0;
      for (let i = 0; i < strokes.length; i++) {
        sum += strokes[i].nodes.length;
      }
      return sum;
    };

    const enforceNodeBudget = () => {
      let total = totalNodeCount();
      while (total > MAX_TOTAL_NODES && strokes.length > 0) {
        const first = strokes[0];
        if (first.nodes.length > 1) {
          first.nodes.shift();
          total -= 1;
        } else {
          strokes.shift();
          total -= 1;
        }
      }
    };

    const advanceChiselAndEmit = (dt: number, now: number) => {
      if (!hasTargetDoc) return;

      const prevX = chiselX;
      const prevY = chiselY;

      // Smooth responsive spring-damped follow with subtle inertia
      const alpha = 1 - Math.exp(-CHISEL_FOLLOW_SPEED * dt);
      const nextX = lerp(chiselX, targetDocX, alpha);
      const nextY = lerp(chiselY, targetDocY, alpha);
      chiselVx = (nextX - prevX) / Math.max(0.001, dt);
      chiselVy = (nextY - prevY) / Math.max(0.001, dt);
      chiselX = nextX;
      chiselY = nextY;

      const stepDx = chiselX - prevX;
      const stepDy = chiselY - prevY;
      const moved = Math.hypot(stepDx, stepDy);
      if (moved < 0.25) return;

      if (strokes.length === 0) {
        startNewStroke(prevX, prevY, now);
      }

      const activeStroke = strokes[strokes.length - 1];
      const nodes = activeStroke.nodes;
      const lastNode = nodes[nodes.length - 1];

      const dx = chiselX - lastNode.x;
      const dy = chiselY - lastNode.y;
      const dist = Math.hypot(dx, dy);

      if (dist < NODE_SPACING) return;

      const count = Math.min(18, Math.floor(dist / NODE_SPACING));
      const speed = Math.hypot(chiselVx, chiselVy);
      const speedNorm = Math.min(1, speed / 1500);

      for (let s = 1; s <= count; s++) {
        const t = s / count;
        const px = lastNode.x + dx * t;
        const py = lastNode.y + dy * t;
        const prevRef = nodes[nodes.length - 1];
        const segLen = Math.hypot(px - prevRef.x, py - prevRef.y);
        activeStroke.totalArc += segLen;

        const arc = activeStroke.totalArc;
        const seed = activeStroke.seedOffset;

        // Smooth organic rock-fracture width & asymmetric wall serration
        const widthMod = 0.82 + 0.28 * fbm1D(arc * 0.032 + seed);
        const halfCavity = Math.min(3.7, Math.max(2.0, (2.55 + speedNorm * 0.55) * widthMod));
        const halfGold = halfCavity * 0.48; // Gold strictly contained inside the recessed marble cut

        const jitterL = fbm1D(arc * 0.085 + seed + 7.1) * 0.95;
        const jitterR = fbm1D(arc * 0.085 + seed + 53.9) * 0.95;

        let branch: FractureBranch | null = null;
        if (arc - activeStroke.lastBranchArc > 175 && hash1(arc + seed) > 0.35) {
          activeStroke.lastBranchArc = arc;
          const baseAngle = Math.atan2(py - prevRef.y, px - prevRef.x);
          const side = hash1(arc * 0.37 + seed) > 0.5 ? 1 : -1;
          branch = buildBranchPoints(px, py, baseAngle, side, arc + seed);
        }

        nodes.push({
          x: px,
          y: py,
          arcLen: arc,
          halfCavity,
          halfGold,
          jitterL,
          jitterR,
          born: now,
          life: TRAIL_LIFE_MS,
          branch,
        });
      }

      enforceNodeBudget();
    };

    const drawStroke = (
      stroke: FractureStroke,
      scrollX: number,
      scrollY: number,
      now: number,
      isActiveStroke: boolean
    ) => {
      if (!ctx) return;
      const nodes = stroke.nodes;
      const nCount = nodes.length;
      if (nCount < 2) return;

      // Build smooth geometry arrays in viewport space
      interface ComputedVertex {
        cx: number;
        cy: number;
        nx: number;
        ny: number;
        dotLight: number;
        outLx: number;
        outLy: number;
        outRx: number;
        outRy: number;
        goldLx: number;
        goldLy: number;
        goldRx: number;
        goldRy: number;
        alpha: number;
        hwCav: number;
        hwGold: number;
        branch: FractureBranch | null;
      }

      const verts: ComputedVertex[] = [];

      for (let i = 0; i < nCount; i++) {
        const node = nodes[i];
        const ageNorm = Math.min(1, Math.max(0, (now - node.born) / node.life));
        const fade = Math.pow(1 - ageNorm, 1.4);

        // Taper smoothly at both tail and newly propagating tip
        const tailTaper = i < 5 ? (i + 1) / 5 : 1;
        const headTaper =
          isActiveStroke && i > nCount - 5
            ? Math.max(0.18, (nCount - i) / 5)
            : i > nCount - 4
              ? Math.max(0.12, (nCount - i) / 4)
              : 1;
        const taper = Math.min(tailTaper, headTaper);

        // Tangent from neighbors (central difference avoids sharp angular kinks)
        const prev = nodes[Math.max(0, i - 1)];
        const next = nodes[Math.min(nCount - 1, i + 1)];
        let tx = next.x - prev.x;
        let ty = next.y - prev.y;
        const tLen = Math.hypot(tx, ty) || 1;
        tx /= tLen;
        ty /= tLen;

        // Normal pointing to the "Left" side of travel
        const nx = -ty;
        const ny = tx;
        const dotLight = nx * LIGHT_X + ny * LIGHT_Y;

        // Organic path center sway
        const centerSway = fbm1D(node.arcLen * 0.045 + stroke.seedOffset + 3.3) * 0.9 * taper;
        const cx = node.x - scrollX + nx * centerSway;
        const cy = node.y - scrollY + ny * centerSway;

        // As the fracture heals/fades, the inner gold settles gently
        const widthScale = taper * (0.55 + 0.45 * fade);
        const hwCav = node.halfCavity * widthScale;
        const hwGold = node.halfGold * widthScale;

        const wL = hwCav + node.jitterL * taper * 0.55;
        const wR = hwCav + node.jitterR * taper * 0.55;
        const gL = Math.min(wL - 0.55 * taper, hwGold + node.jitterL * taper * 0.35);
        const gR = Math.min(wR - 0.55 * taper, hwGold + node.jitterR * taper * 0.35);

        verts.push({
          cx,
          cy,
          nx,
          ny,
          dotLight,
          outLx: cx + nx * wL,
          outLy: cy + ny * wL,
          outRx: cx - nx * wR,
          outRy: cy - ny * wR,
          goldLx: cx + nx * Math.max(0.25, gL),
          goldLy: cy + ny * Math.max(0.25, gL),
          goldRx: cx - nx * Math.max(0.25, gR),
          goldRy: cy - ny * Math.max(0.25, gR),
          alpha: fade,
          hwCav,
          hwGold,
          branch: node.branch,
        });
      }

      const first = verts[0];
      const last = verts[verts.length - 1];
      const tipX = isActiveStroke && hasTargetDoc ? chiselX - scrollX : last.cx;
      const tipY = isActiveStroke && hasTargetDoc ? chiselY - scrollY : last.cy;
      const avgAlpha = verts.reduce((acc, v) => acc + v.alpha, 0) / verts.length;
      if (avgAlpha <= 0.015) return;

      let minX = first.cx;
      let maxX = first.cx;
      let minY = first.cy;
      let maxY = first.cy;
      for (let i = 1; i < verts.length; i++) {
        const v = verts[i];
        if (v.cx < minX) minX = v.cx;
        if (v.cx > maxX) maxX = v.cx;
        if (v.cy < minY) minY = v.cy;
        if (v.cy > maxY) maxY = v.cy;
      }
      if (maxX - minX < 24) {
        minX -= 12;
        maxX += 12;
      }
      if (maxY - minY < 24) {
        minY -= 12;
        maxY += 12;
      }

      // Helper: trace a smooth closed ribbon polygon (left edge forward -> right edge backward)
      const traceRibbonPolygon = (
        getL: (v: ComputedVertex) => [number, number],
        getR: (v: ComputedVertex) => [number, number],
        tipX: number,
        tipY: number,
        tailX: number,
        tailY: number
      ) => {
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);

        for (let i = 0; i < verts.length - 1; i++) {
          const [x0, y0] = getL(verts[i]);
          const [x1, y1] = getL(verts[i + 1]);
          const mx = (x0 + x1) * 0.5;
          const my = (y0 + y1) * 0.5;
          ctx.quadraticCurveTo(x0, y0, mx, my);
        }
        const [endLx, endLy] = getL(last);
        ctx.lineTo(endLx, endLy);
        ctx.lineTo(tipX, tipY);

        for (let i = verts.length - 1; i > 0; i--) {
          const [x0, y0] = getR(verts[i]);
          const [x1, y1] = getR(verts[i - 1]);
          const mx = (x0 + x1) * 0.5;
          const my = (y0 + y1) * 0.5;
          ctx.quadraticCurveTo(x0, y0, mx, my);
        }
        const [startRx, startRy] = getR(first);
        ctx.lineTo(startRx, startRy);
        ctx.closePath();
      };

      // ───────────────────────────────────────────────────────────────
      // LAYER 1: Recessed marble cut cavity & directional inner bevels
      // (NO bright white outer halo! Outer marble remains natural white.)
      // ───────────────────────────────────────────────────────────────
      // Base recessed cut stone fill prevents anti-aliasing seams between slope quads
      traceRibbonPolygon(
        (v) => [v.outLx, v.outLy],
        (v) => [v.outRx, v.outRy],
        tipX,
        tipY,
        first.cx,
        first.cy
      );
      ctx.fillStyle = `rgba(214, 207, 194, ${(0.84 * avgAlpha).toFixed(3)})`;
      ctx.fill();

      for (let i = 0; i < verts.length - 1; i++) {
        const a = verts[i];
        const b = verts[i + 1];
        const segAlpha = Math.min(a.alpha, b.alpha);
        if (segAlpha <= 0.02) continue;

        // Wall facing AWAY from top-left light casts an inward shadow down its slope;
        // Wall facing TOWARD top-left light receives soft angled ivory illumination.
        const dot = (a.dotLight + b.dotLight) * 0.5;

        // Left bevel slope (outerL -> goldL)
        // Left wall faces INWARD toward (-nx, -ny), so its light alignment is -dot.
        const leftLit = -dot;
        ctx.beginPath();
        ctx.moveTo(a.outLx, a.outLy);
        ctx.lineTo(b.outLx, b.outLy);
        ctx.lineTo(b.goldLx, b.goldLy);
        ctx.lineTo(a.goldLx, a.goldLy);
        ctx.closePath();
        if (leftLit >= 0) {
          const shade = Math.round(238 + leftLit * 15);
          ctx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 10}, ${(0.82 * segAlpha).toFixed(3)})`;
        } else {
          const darkness = Math.abs(leftLit);
          const r = Math.round(182 - darkness * 68);
          const g = Math.round(173 - darkness * 70);
          const bl = Math.round(158 - darkness * 72);
          ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${(0.86 * segAlpha).toFixed(3)})`;
        }
        ctx.fill();

        // Right bevel slope (outerR -> goldR)
        // Right wall faces INWARD toward (+nx, +ny), so its light alignment is +dot.
        const rightLit = dot;
        ctx.beginPath();
        ctx.moveTo(a.outRx, a.outRy);
        ctx.lineTo(b.outRx, b.outRy);
        ctx.lineTo(b.goldRx, b.goldRy);
        ctx.lineTo(a.goldRx, a.goldRy);
        ctx.closePath();
        if (rightLit >= 0) {
          const shade = Math.round(238 + rightLit * 15);
          ctx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 10}, ${(0.82 * segAlpha).toFixed(3)})`;
        } else {
          const darkness = Math.abs(rightLit);
          const r = Math.round(182 - darkness * 68);
          const g = Math.round(173 - darkness * 70);
          const bl = Math.round(158 - darkness * 72);
          ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${(0.86 * segAlpha).toFixed(3)})`;
        }
        ctx.fill();

        // Crisp hairline recessed edge darkening along the cut marble lip where light dips inward
        if (leftLit < -0.05) {
          ctx.beginPath();
          ctx.moveTo(a.outLx, a.outLy);
          ctx.lineTo(b.outLx, b.outLy);
          ctx.strokeStyle = `rgba(104, 90, 68, ${(0.32 * Math.abs(leftLit) * segAlpha).toFixed(3)})`;
          ctx.lineWidth = 0.72;
          ctx.stroke();
        }
        if (rightLit < -0.05) {
          ctx.beginPath();
          ctx.moveTo(a.outRx, a.outRy);
          ctx.lineTo(b.outRx, b.outRy);
          ctx.strokeStyle = `rgba(104, 90, 68, ${(0.32 * Math.abs(rightLit) * segAlpha).toFixed(3)})`;
          ctx.lineWidth = 0.72;
          ctx.stroke();
        }
      }

      // ───────────────────────────────────────────────────────────────
      // LAYER 2: Dark inner contact shadow / ambient occlusion at cavity floor
      // ───────────────────────────────────────────────────────────────
      traceRibbonPolygon(
        (v) => [v.goldLx + v.nx * 0.45, v.goldLy + v.ny * 0.45],
        (v) => [v.goldRx - v.nx * 0.45, v.goldRy - v.ny * 0.45],
        tipX,
        tipY,
        first.cx,
        first.cy
      );
      ctx.fillStyle = `rgba(42, 31, 12, ${(0.72 * avgAlpha).toFixed(3)})`;
      ctx.fill();

      // ───────────────────────────────────────────────────────────────
      // LAYER 3: Organic branches fused into the main fracture cavity
      // ───────────────────────────────────────────────────────────────
      for (let i = 1; i < verts.length - 2; i++) {
        const v = verts[i];
        if (!v.branch || v.alpha < 0.08) continue;

        const bPts = v.branch.points;
        // Branch recessed groove shadow
        ctx.beginPath();
        ctx.moveTo(bPts[0].x - scrollX, bPts[0].y - scrollY);
        for (let j = 1; j < bPts.length; j++) {
          ctx.lineTo(bPts[j].x - scrollX, bPts[j].y - scrollY);
        }
        ctx.strokeStyle = `rgba(54, 40, 16, ${(0.45 * v.alpha).toFixed(3)})`;
        ctx.lineWidth = 1.65;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Branch contained champagne gold filament
        ctx.beginPath();
        ctx.moveTo(bPts[0].x - scrollX, bPts[0].y - scrollY);
        for (let j = 1; j < bPts.length; j++) {
          const p = bPts[j];
          ctx.lineTo(p.x - scrollX, p.y - scrollY);
        }
        ctx.strokeStyle = `rgba(196, 154, 66, ${(0.82 * v.alpha).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // ───────────────────────────────────────────────────────────────
      // LAYER 4: Recessed solid champagne gold filling (strictly inside cut)
      // ───────────────────────────────────────────────────────────────
      traceRibbonPolygon(
        (v) => [v.goldLx, v.goldLy],
        (v) => [v.goldRx, v.goldRy],
        tipX,
        tipY,
        first.cx,
        first.cy
      );
      const goldGrad = ctx.createLinearGradient(minX, minY, maxX, maxY);
      goldGrad.addColorStop(0, `rgba(128, 92, 26, ${(0.95 * avgAlpha).toFixed(3)})`);
      goldGrad.addColorStop(0.32, `rgba(190, 148, 60, ${(0.96 * avgAlpha).toFixed(3)})`);
      goldGrad.addColorStop(0.54, `rgba(226, 189, 98, ${(0.98 * avgAlpha).toFixed(3)})`);
      goldGrad.addColorStop(0.78, `rgba(174, 132, 48, ${(0.96 * avgAlpha).toFixed(3)})`);
      goldGrad.addColorStop(1, `rgba(118, 84, 22, ${(0.95 * avgAlpha).toFixed(3)})`);
      ctx.fillStyle = goldGrad;
      ctx.fill();

      // ───────────────────────────────────────────────────────────────
      // LAYER 5: Internal metallic gold highlights (strictly INSIDE gold)
      // ───────────────────────────────────────────────────────────────
      const specStart = Math.max(0, Math.floor(verts.length * 0.25));
      if (verts.length - specStart >= 2) {
        ctx.beginPath();
        const s0 = verts[specStart];
        ctx.moveTo(s0.cx + 0.15, s0.cy + 0.15);
        for (let i = specStart + 1; i < verts.length - 1; i++) {
          const a = verts[i];
          const b = verts[i + 1];
          const mx = (a.cx + b.cx) * 0.5 + 0.15;
          const my = (a.cy + b.cy) * 0.5 + 0.15;
          ctx.quadraticCurveTo(a.cx + 0.15, a.cy + 0.15, mx, my);
        }
        ctx.lineTo(tipX + 0.15, tipY + 0.15);

        const specGrad = ctx.createLinearGradient(s0.cx, s0.cy, tipX, tipY);
        specGrad.addColorStop(0, 'rgba(255, 245, 210, 0)');
        specGrad.addColorStop(0.55, `rgba(255, 246, 214, ${(0.42 * avgAlpha).toFixed(3)})`);
        specGrad.addColorStop(1, `rgba(255, 250, 228, ${(0.78 * last.alpha).toFixed(3)})`);
        ctx.strokeStyle = specGrad;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 0.72;
        ctx.stroke();
      }
    };

    const drawFractureTrail = (now: number) => {
      if (!ctx || !canvas) return;

      // Prune expired nodes & empty strokes
      for (let s = strokes.length - 1; s >= 0; s--) {
        const nodes = strokes[s].nodes;
        while (nodes.length > 0 && now - nodes[0].born >= nodes[0].life) {
          nodes.shift();
        }
        if (nodes.length < 2 && !(s === strokes.length - 1 && nodes.length === 1 && now - nodes[0].born < 250)) {
          strokes.splice(s, 1);
        }
      }

      if (strokes.length === 0) {
        if (canvasDirty) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvasDirty = false;
        }
        return;
      }

      canvasDirty = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewW, viewH);

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      for (let s = 0; s < strokes.length; s++) {
        drawStroke(strokes[s], scrollX, scrollY, now, s === strokes.length - 1);
      }

      // Mask out transparent/hollow foreground UI & typography blocks so the
      // fracture never leaks through letters, line gaps, or translucent nav.
      // (Opaque cards, images, and buttons are additionally occluded by CSS z-10.)
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      const occluders = getOccluders();
      for (let i = 0; i < occluders.length; i++) {
        const el = occluders[i];
        if (!el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        if (
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.bottom < 0 ||
          rect.top > viewH ||
          rect.right < 0 ||
          rect.left > viewW
        ) {
          continue;
        }
        const radiusAttr = el.getAttribute('data-kintsugi-radius');
        const radius = radiusAttr ? Number(radiusAttr) : 6;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function' && radius > 0) {
          ctx.roundRect(rect.left, rect.top, rect.width, rect.height, radius);
        } else {
          ctx.rect(rect.left, rect.top, rect.width, rect.height);
        }
        ctx.fill();
      }
      ctx.restore();
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastTickTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;

      if (innerRef.current) {
        innerRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      const target = e.target as HTMLElement;
      if (target && target.closest) {
        const interactive = target.closest(
          'a, button, input, textarea, select, [role="button"], [data-interactive="true"], .group, .cursor-pointer, [onclick], img, svg'
        );
        isHovered.current = !!interactive;
      }

      if (!prefersReducedMotion) {
        const docX = e.clientX + window.scrollX;
        const docY = e.clientY + window.scrollY;
        const now = performance.now();

        if (!hasTargetDoc) {
          hasTargetDoc = true;
          targetDocX = docX;
          targetDocY = docY;
          chiselX = docX;
          chiselY = docY;
          startNewStroke(docX, docY, now);
        } else {
          const jumpDist = Math.hypot(docX - targetDocX, docY - targetDocY);
          if (jumpDist > TELEPORT_JUMP_DIST) {
            // Start a separate fracture seamlessly if pointer jumped across window edge
            chiselX = docX;
            chiselY = docY;
            chiselVx = 0;
            chiselVy = 0;
            startNewStroke(docX, docY, now);
          }
          targetDocX = docX;
          targetDocY = docY;
        }
      }

      ensureLoop();
    };

    const onScroll = () => {
      if (strokes.length > 0) {
        ensureLoop();
      }
    };

    const onMouseDown = () => {
      if (outerRef.current) outerRef.current.classList.add('cursor-clicked');
      if (innerRef.current) innerRef.current.classList.add('cursor-clicked');
      ensureLoop();
    };

    const onMouseUp = () => {
      if (outerRef.current) outerRef.current.classList.remove('cursor-clicked');
      if (innerRef.current) innerRef.current.classList.remove('cursor-clicked');
    };

    const onDocumentLeave = () => {
      hasTargetDoc = false;
    };

    const animate = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - (lastTickTime || now)) / 1000));
      lastTickTime = now;

      outer.current.x += (mouse.current.x - outer.current.x) * 0.18;
      outer.current.y += (mouse.current.y - outer.current.y) * 0.18;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${outer.current.x}px, ${outer.current.y}px, 0)`;

        if (isHovered.current) {
          outerRef.current.classList.add('cursor-hovered');
        } else {
          outerRef.current.classList.remove('cursor-hovered');
        }
      }

      if (!prefersReducedMotion) {
        advanceChiselAndEmit(dt, now);
        drawFractureTrail(now);
      } else if (canvasDirty && ctx && canvas) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvasDirty = false;
        strokes.length = 0;
      }

      const chiselSettled =
        !hasTargetDoc ||
        (Math.abs(targetDocX - chiselX) < 0.2 && Math.abs(targetDocY - chiselY) < 0.2);

      const outerSettled =
        Math.abs(mouse.current.x - outer.current.x) < 0.08 &&
        Math.abs(mouse.current.y - outer.current.y) < 0.08;

      if (outerSettled && chiselSettled && strokes.length === 0 && !canvasDirty) {
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(animate);
    };

    const unsubscribeMouseMove = subscribeMouseMove(onMouseMove);
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('mouseleave', onDocumentLeave);
    ensureLoop();

    return () => {
      unsubscribeMouseMove();
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('mouseleave', onDocumentLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
      const styleEl = document.getElementById('custom-cursor-styles');
      if (styleEl) styleEl.remove();
    };
  }, [isTouch, prefersReducedMotion]);

  if (isTouch) return null;

  return (
    <>
      {/* 3D Kintsugi Marble Inner-Bevel Excavation Trail Overlay (sits above marble z-0/z-1, below content z-10) */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[2]"
        />
      )}

      {/* Outer Ring Container */}
      <div
        ref={outerRef}
        className="fixed top-0 left-0 pointer-events-none z-[9998]"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div className="w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[#B88E3D] transition-[transform,border-color,border-width,box-shadow] duration-250 ease-out [.cursor-hovered_&]:scale-150 [.cursor-hovered_&]:border-[2.5px] [.cursor-hovered_&]:border-[#9A7225] [.cursor-hovered_&]:shadow-[0_0_16px_rgba(184,142,61,0.38)] [.cursor-clicked_&]:scale-85" />
      </div>

      {/* Inner Circle Container */}
      <div
        ref={innerRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div className="w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1A1917] ring-1 ring-[#F4E3AF]/85 shadow-[0_1px_4px_rgba(42,31,12,0.35)] transition-transform duration-150 ease-out [.cursor-clicked_&]:scale-75" />
      </div>
    </>
  );
};
export default CustomCursor;

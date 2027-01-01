/**
 * 數字 1~100 互動樂園 — 多位數筆順描寫畫板（自動調整 1/2/3 位數線寬與欄位虛線）
 */
(function () {
  const LOGICAL_SIZE = 400;
  const SCALE = LOGICAL_SIZE / 100;
  const CHECKPOINT_STEP = 5;
  const MIN_CHECKPOINTS = 6;
  const COMPLETE_RATIO = 0.85;
  const CONFETTI_COLORS = ['#FF6B6B', '#FFD166', '#06D6A0', '#4ECDC4', '#7B61FF', '#FF8FAB', '#FF9F1C', '#38BDF8'];

  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  function samplePolyline(rawPoints, step) {
    if (!rawPoints || rawPoints.length < 2) return rawPoints ? rawPoints.slice() : [];
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < rawPoints.length - 1; i += 1) {
      const l = dist(rawPoints[i], rawPoints[i + 1]);
      segLens.push(l);
      totalLen += l;
    }
    if (totalLen < 1) return [rawPoints[0].slice(), rawPoints[rawPoints.length - 1].slice()];
    const count = Math.max(MIN_CHECKPOINTS, Math.ceil(totalLen / (step || CHECKPOINT_STEP)) + 1);
    const result = [];
    for (let k = 0; k < count; k += 1) {
      const target = (k / (count - 1)) * totalLen;
      let acc = 0;
      let placed = false;
      for (let i = 0; i < segLens.length; i += 1) {
        const l = segLens[i];
        if (acc + l >= target || i === segLens.length - 1) {
          const t = l > 0 ? Math.max(0, Math.min(1, (target - acc) / l)) : 0;
          result.push([
            rawPoints[i][0] + (rawPoints[i + 1][0] - rawPoints[i][0]) * t,
            rawPoints[i][1] + (rawPoints[i + 1][1] - rawPoints[i][1]) * t
          ]);
          placed = true;
          break;
        }
        acc += l;
      }
      if (!placed) result.push(rawPoints[rawPoints.length - 1].slice());
    }
    return result;
  }

  function traceSmoothPath(ctx, pts) {
    if (!pts || pts.length === 0) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * SCALE, pts[0][1] * SCALE);
    if (pts.length === 2) { ctx.lineTo(pts[1][0] * SCALE, pts[1][1] * SCALE); return; }
    const SHARP_ANGLE_RAD = (42 * Math.PI) / 180;
    for (let i = 1; i < pts.length - 1; i += 1) {
      const pPrev = pts[i - 1], pCurr = pts[i], pNext = pts[i + 1];
      const v1x = pCurr[0] - pPrev[0], v1y = pCurr[1] - pPrev[1];
      const v2x = pNext[0] - pCurr[0], v2y = pNext[1] - pCurr[1];
      const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
      let turnAngle = Math.PI;
      if (l1 > 0.001 && l2 > 0.001) {
        turnAngle = Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2))));
      }
      if (turnAngle <= SHARP_ANGLE_RAD) {
        ctx.quadraticCurveTo(pCurr[0] * SCALE, pCurr[1] * SCALE, ((pCurr[0] + pNext[0]) / 2) * SCALE, ((pCurr[1] + pNext[1]) / 2) * SCALE);
      } else {
        ctx.lineTo(pCurr[0] * SCALE, pCurr[1] * SCALE);
      }
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0] * SCALE, last[1] * SCALE);
  }

  function drawStar(ctx, cx, cy, outerR, innerR, points, fill, rotation) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation || 0);
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / points - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  class TracingBoard {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.callbacks = callbacks || {};

      this.numStr = '1';
      this.rawStrokes = [];
      this.sampledStrokes = [];
      this.strokeWidth = 28;
      this.guideLines = [];
      this.hitRadius = 13;

      this.currentStrokeIdx = 0;
      this.progressIdx = 0;
      this.completed = false;
      this.isDrawing = false;
      this.activePointerId = null;
      this.liveTrail = [];

      this.color = '#1F8F5F';
      this.isRainbow = false;
      this.sPenOnly = false;

      this.demoActive = false;
      this.demoStrokeIdx = 0;
      this.demoT = 0;
      this.demoPause = 0;

      this.guidePhase = 0;
      this.lastFrameTime = 0;
      this.rafId = null;
      this.particles = [];
      this.dpr = window.devicePixelRatio || 1;
      this.cssSize = LOGICAL_SIZE;

      this._bindEvents();
      this.resize();
      this._startLoop();
    }

    _bindEvents() {
      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onPointerMove = this._handlePointerMove.bind(this);
      this._onPointerUp = this._handlePointerUp.bind(this);
      this._onResize = this.resize.bind(this);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('pointercancel', this._onPointerUp);
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      window.addEventListener('resize', this._onResize);
      if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(this.canvas.parentElement);
      }
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const size = Math.max(200, Math.round(Math.min(rect.width || LOGICAL_SIZE, rect.height || LOGICAL_SIZE)));
      this.cssSize = size;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.width = Math.round(size * this.dpr);
      this.canvas.height = Math.round(size * this.dpr);
    }

    _getNormalizedPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) / rect.width) * 100,
        ((e.clientY - rect.top) / rect.height) * 100
      ];
    }

    _getStrokeBrush(strokeIdx) {
      if (!this.isRainbow) return this.color;
      const grad = this.ctx.createLinearGradient(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      const colors = ['#FF6B6B', '#FF9F1C', '#FFD166', '#06D6A0', '#38BDF8', '#7B61FF'];
      colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), colors[(i + (strokeIdx || 0)) % colors.length]));
      return grad;
    }

    loadNumber(numStr) {
      this.numStr = String(numStr);
      const layout = window.getNumberStrokes ? window.getNumberStrokes(this.numStr) : { strokes: [], strokeWidth: 28, guideLines: [] };
      this.rawStrokes = layout.strokes;
      this.strokeWidth = layout.strokeWidth || 28;
      this.guideLines = layout.guideLines || [];
      this.hitRadius = this.numStr.length >= 3 ? 11 : this.numStr.length === 2 ? 12 : 13;
      this.sampledStrokes = this.rawStrokes.map((s) => samplePolyline(s, CHECKPOINT_STEP));
      this.reset(false);
    }

    reset(clearParticles = true) {
      this.currentStrokeIdx = 0;
      this.progressIdx = 0;
      this.completed = false;
      this.isDrawing = false;
      this.activePointerId = null;
      this.liveTrail = [];
      this.demoActive = false;
      this.guidePhase = 0;
      if (clearParticles) this.particles = [];
      if (this.callbacks.onProgress) this.callbacks.onProgress(0, this.sampledStrokes.length);
    }

    setColor(colorOrRainbow) {
      if (colorOrRainbow === 'rainbow') this.isRainbow = true;
      else { this.isRainbow = false; this.color = colorOrRainbow || '#1F8F5F'; }
    }

    setSPenOnly(flag) { this.sPenOnly = Boolean(flag); }

    playDemo() {
      if (!this.sampledStrokes.length) return;
      this.demoActive = true;
      this.demoStrokeIdx = 0;
      this.demoT = 0;
      this.demoPause = 0;
      this.isDrawing = false;
      this.liveTrail = [];
      if (this.callbacks.onDemoChange) this.callbacks.onDemoChange(true);
    }

    stopDemo() {
      if (!this.demoActive) return;
      this.demoActive = false;
      if (this.callbacks.onDemoChange) this.callbacks.onDemoChange(false);
    }

    _handlePointerDown(e) {
      if (this.sPenOnly && e.pointerType === 'touch') {
        if (this.callbacks.onPalmIgnored) this.callbacks.onPalmIgnored();
        return;
      }
      if (window.SoundEngine) window.SoundEngine.unlockAudio();
      if (this.demoActive) this.stopDemo();
      if (this.completed) return;
      e.preventDefault();
      this.isDrawing = true;
      this.activePointerId = e.pointerId;
      try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
      const pt = this._getNormalizedPoint(e);
      this.liveTrail = [pt];
      this._checkProgress(pt);
    }

    _handlePointerMove(e) {
      if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
      if (this.sPenOnly && e.pointerType === 'touch') return;
      e.preventDefault();
      const pt = this._getNormalizedPoint(e);
      this.liveTrail.push(pt);
      if (this.liveTrail.length > 14) this.liveTrail.shift();
      this._checkProgress(pt);
    }

    _handlePointerUp(e) {
      if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
      this.isDrawing = false;
      this.activePointerId = null;
      this.liveTrail = [];
    }

    _checkProgress(pt) {
      const stroke = this.sampledStrokes[this.currentStrokeIdx];
      if (!stroke || stroke.length < 2) return;
      const lastIdx = stroke.length - 1;
      const endLook = Math.min(lastIdx, this.progressIdx + 3);
      let matchedPt = null;
      for (let i = this.progressIdx; i <= endLook; i += 1) {
        if (dist(pt, stroke[i]) <= this.hitRadius) {
          this.progressIdx = Math.max(this.progressIdx, i);
          matchedPt = stroke[i];
        }
      }
      if (matchedPt) {
        this._spawnSparkles(matchedPt[0] * SCALE, matchedPt[1] * SCALE, 4);
        if (window.SoundEngine) window.SoundEngine.playCrayonTick();
        if (this.progressIdx / lastIdx >= COMPLETE_RATIO || this.progressIdx >= lastIdx) {
          this._finishCurrentStroke();
        }
      }
    }

    _finishCurrentStroke() {
      const stroke = this.sampledStrokes[this.currentStrokeIdx];
      const endPt = stroke[stroke.length - 1];
      this._spawnSparkles(endPt[0] * SCALE, endPt[1] * SCALE, 12);
      const finishedIdx = this.currentStrokeIdx;
      this.currentStrokeIdx += 1;
      this.progressIdx = 0;
      this.liveTrail = [];
      if (this.callbacks.onProgress) this.callbacks.onProgress(this.currentStrokeIdx, this.sampledStrokes.length);

      if (this.currentStrokeIdx >= this.sampledStrokes.length) {
        this.completed = true;
        this.isDrawing = false;
        this._spawnConfettiBurst();
        if (this.callbacks.onComplete) this.callbacks.onComplete(this.numStr);
      } else if (this.callbacks.onStrokeDone) {
        this.callbacks.onStrokeDone(finishedIdx);
      }
    }

    _spawnSparkles(x, y, count) {
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const s = 1.4 + Math.random() * 3.8;
        this.particles.push({
          kind: 'star', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.8,
          size: 5 + Math.random() * 6,
          color: Math.random() < 0.45 ? '#FFD166' : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rotation: Math.random() * Math.PI, vRot: (Math.random() - 0.5) * 0.25,
          life: 1, decay: 0.026 + Math.random() * 0.02
        });
      }
    }

    _spawnConfettiBurst() {
      for (let i = 0; i < 60; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const s = 2.8 + Math.random() * 7.2;
        this.particles.push({
          kind: i % 3 === 0 ? 'star' : 'rect',
          x: LOGICAL_SIZE / 2 + (Math.random() - 0.5) * 60,
          y: LOGICAL_SIZE / 2 + (Math.random() - 0.5) * 60,
          vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3.6,
          size: 7 + Math.random() * 8,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rotation: Math.random() * Math.PI * 2, vRot: (Math.random() - 0.5) * 0.28,
          life: 1, decay: 0.011 + Math.random() * 0.01
        });
      }
    }

    _updateParticles(dtFactor) {
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.x += p.vx * dtFactor; p.y += p.vy * dtFactor;
        p.vy += (p.kind === 'rect' ? 0.16 : 0.08) * dtFactor;
        p.vx *= 0.985; p.rotation += p.vRot * dtFactor; p.life -= p.decay * dtFactor;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }

    _startLoop() {
      this.lastFrameTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(48, Math.max(4, now - this.lastFrameTime));
        this.lastFrameTime = now;
        this.guidePhase = (this.guidePhase + dt * 0.00055) % 1;
        if (this.demoActive) {
          if (this.demoPause > 0) this.demoPause -= dt;
          else {
            this.demoT += dt * 0.00095;
            if (this.demoT >= 1) {
              this.demoT = 0; this.demoStrokeIdx += 1; this.demoPause = 240;
              if (this.demoStrokeIdx >= this.sampledStrokes.length) this.stopDemo();
            }
          }
        }
        this._updateParticles(dt / 16.67);
        this._render(now);
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }

    _render(now) {
      const ctx = this.ctx;
      const scaleToLogical = (this.cssSize * this.dpr) / LOGICAL_SIZE;
      ctx.save();
      ctx.setTransform(scaleToLogical, 0, 0, scaleToLogical, 0, 0);

      // 背景格線
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      ctx.save();
      ctx.strokeStyle = '#E8EFE9';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, LOGICAL_SIZE - 20, LOGICAL_SIZE - 20);
      ctx.strokeStyle = '#DCE8DF';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(16, LOGICAL_SIZE / 2);
      ctx.lineTo(LOGICAL_SIZE - 16, LOGICAL_SIZE / 2);
      this.guideLines.forEach((xNorm) => {
        ctx.moveTo(xNorm * SCALE, 18);
        ctx.lineTo(xNorm * SCALE, LOGICAL_SIZE - 18);
      });
      if (this.guideLines.length === 0) {
        ctx.moveTo(LOGICAL_SIZE / 2, 18);
        ctx.lineTo(LOGICAL_SIZE / 2, LOGICAL_SIZE - 18);
      }
      ctx.stroke();
      ctx.restore();

      // 底字模板
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#E2E8E3';
      ctx.lineWidth = this.strokeWidth + 2;
      this.rawStrokes.forEach((pts) => { traceSmoothPath(ctx, pts); ctx.stroke(); });
      ctx.restore();

      if (this.demoActive) {
        for (let i = 0; i < this.demoStrokeIdx; i += 1) this._drawCompleted(ctx, this.rawStrokes[i], i);
        const sampled = this.sampledStrokes[this.demoStrokeIdx];
        if (sampled && sampled.length >= 2) {
          const t = this.demoPause > 0 ? 1 : Math.min(1, this.demoT);
          const fIdx = t * (sampled.length - 1);
          const i0 = Math.floor(fIdx), i1 = Math.min(sampled.length - 1, i0 + 1);
          const frac = fIdx - i0;
          const tip = [sampled[i0][0] + (sampled[i1][0] - sampled[i0][0]) * frac, sampled[i0][1] + (sampled[i1][1] - sampled[i0][1]) * frac];
          const partial = sampled.slice(0, i0 + 1); partial.push(tip);
          ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FF9F1C'; ctx.lineWidth = this.strokeWidth;
          traceSmoothPath(ctx, partial); ctx.stroke(); ctx.restore();
          drawStar(ctx, tip[0] * SCALE, tip[1] * SCALE, 13, 6, 5, '#FFFFFF', now * 0.008);
        }
      } else {
        for (let i = 0; i < this.currentStrokeIdx; i += 1) this._drawCompleted(ctx, this.rawStrokes[i], i);
        if (!this.completed && this.currentStrokeIdx < this.rawStrokes.length) {
          this._drawActiveGuide(ctx, now);
        }
        if (this.isDrawing && this.liveTrail.length > 1) {
          ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.lineWidth = 8; ctx.globalAlpha = 0.25; ctx.strokeStyle = this._getStrokeBrush(this.currentStrokeIdx);
          traceSmoothPath(ctx, this.liveTrail); ctx.stroke(); ctx.restore();
        }
      }

      this.particles.forEach((p) => {
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === 'star') drawStar(ctx, p.x, p.y, p.size, p.size * 0.45, 5, p.color, p.rotation);
        else { ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.fillStyle = p.color; ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6); }
        ctx.restore();
      });

      ctx.restore();
    }

    _drawCompleted(ctx, pts, idx) {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = this._getStrokeBrush(idx);
      ctx.lineWidth = this.strokeWidth;
      traceSmoothPath(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(4, this.strokeWidth * 0.22);
      traceSmoothPath(ctx, pts); ctx.stroke();
      ctx.restore();
    }

    _drawActiveGuide(ctx, now) {
      const rawPts = this.rawStrokes[this.currentStrokeIdx];
      const sampled = this.sampledStrokes[this.currentStrokeIdx];
      if (!rawPts || !sampled || sampled.length < 2) return;

      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(31, 143, 95, 0.22)';
      ctx.lineWidth = this.strokeWidth + 10;
      traceSmoothPath(ctx, rawPts); ctx.stroke();

      ctx.strokeStyle = '#1F8F5F';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -(now * 0.032);
      traceSmoothPath(ctx, rawPts); ctx.stroke();
      ctx.restore();

      if (this.progressIdx > 0) {
        const doneSlice = sampled.slice(0, this.progressIdx + 1);
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = this._getStrokeBrush(this.currentStrokeIdx);
        ctx.lineWidth = this.strokeWidth;
        traceSmoothPath(ctx, doneSlice); ctx.stroke(); ctx.restore();
      }

      const fIdx = this.progressIdx + (sampled.length - 1 - this.progressIdx) * this.guidePhase;
      const i0 = Math.min(sampled.length - 1, Math.floor(fIdx));
      const i1 = Math.min(sampled.length - 1, i0 + 1);
      const frac = fIdx - i0;
      const gx = (sampled[i0][0] + (sampled[i1][0] - sampled[i0][0]) * frac) * SCALE;
      const gy = (sampled[i0][1] + (sampled[i1][1] - sampled[i0][1]) * frac) * SCALE;
      drawStar(ctx, gx, gy, 11, 5, 5, '#FFD166', now * 0.004);

      const startPt = sampled[0];
      const sx = startPt[0] * SCALE, sy = startPt[1] * SCALE;
      const rBadge = this.numStr.length >= 3 ? 10 : 12;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(1 + Math.sin(now * 0.007) * 0.09, 1 + Math.sin(now * 0.007) * 0.09);
      ctx.beginPath(); ctx.arc(0, 0, rBadge + 4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,107,107,0.25)'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, rBadge, 0, Math.PI * 2); ctx.fillStyle = '#FF6B6B'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${this.numStr.length >= 3 ? 11 : 13}px "Segoe UI","Noto Sans TC",sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(this.currentStrokeIdx + 1), 0, 0.5);
      ctx.restore();
    }
  }

  window.TracingBoard = TracingBoard;
})();

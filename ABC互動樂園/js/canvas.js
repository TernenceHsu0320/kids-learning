/**
 * ABC 互動樂園 — 高寬容度英文四線格描寫畫板
 * 支援「大小寫並排（先大寫再小寫，預設）」、「僅大寫」、「僅小寫」，採用等比例縮放確保圓形不變形
 */
(function () {
  const CHECKPOINT_STEP = 18; // 邏輯像素取樣間距
  const MIN_CHECKPOINTS = 6;
  const COMPLETE_RATIO = 0.85;

  const CONFETTI_COLORS = [
    '#FF6B6B', '#FFD166', '#06D6A0', '#4ECDC4',
    '#7B61FF', '#FF8FAB', '#FF9F1C', '#38BDF8'
  ];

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
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 2) {
      ctx.lineTo(pts[1][0], pts[1][1]);
      return;
    }
    const SHARP_ANGLE_RAD = (42 * Math.PI) / 180;
    for (let i = 1; i < pts.length - 1; i += 1) {
      const pPrev = pts[i - 1];
      const pCurr = pts[i];
      const pNext = pts[i + 1];
      const v1x = pCurr[0] - pPrev[0];
      const v1y = pCurr[1] - pPrev[1];
      const v2x = pNext[0] - pCurr[0];
      const v2y = pNext[1] - pCurr[1];
      const l1 = Math.hypot(v1x, v1y);
      const l2 = Math.hypot(v2x, v2y);

      let turnAngle = Math.PI;
      if (l1 > 0.001 && l2 > 0.001) {
        const cosA = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
        turnAngle = Math.acos(cosA);
      }

      if (turnAngle <= SHARP_ANGLE_RAD) {
        const mx = (pCurr[0] + pNext[0]) / 2;
        const my = (pCurr[1] + pNext[1]) / 2;
        ctx.quadraticCurveTo(pCurr[0], pCurr[1], mx, my);
      } else {
        ctx.lineTo(pCurr[0], pCurr[1]);
      }
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
  }

  function drawStar(ctx, cx, cy, outerR, innerR, points, fill, rotation) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation || 0);
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / points - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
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

      this.mode = 'both'; // 'both' | 'upper' | 'lower'
      this.upperChar = 'A';
      this.lowerChar = 'a';
      this.logicalW = 640;
      this.logicalH = 380;
      this.unitScale = 3.2;
      this.offsetY = 30;
      this.strokeWidth = 23;
      this.templateWidth = 25;
      this.guideHaloWidth = 33;
      this.hitRadius = 46;

      this.entries = []; // [{ points, sampled, group: 'upper'|'lower', localNum: 1..N }]
      this.currentStrokeIdx = 0;
      this.progressIdx = 0;
      this.completed = false;
      this.isDrawing = false;
      this.activePointerId = null;
      this.liveTrail = [];

      this.color = '#2579B8';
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
      this.cssW = this.logicalW;
      this.cssH = this.logicalH;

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
      this.cssW = Math.max(180, Math.round(rect.width || this.logicalW));
      this.cssH = Math.max(140, Math.round(rect.height || this.logicalH));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.width = Math.round(this.cssW * this.dpr);
      this.canvas.height = Math.round(this.cssH * this.dpr);
    }

    _getLogicalPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) / rect.width) * this.logicalW,
        ((e.clientY - rect.top) / rect.height) * this.logicalH
      ];
    }

    _mapStrokes(charKey, group, offsetX, offsetY, scale) {
      const allStrokes = window.ABC_STROKES || {};
      const list = allStrokes[charKey] || [];
      return list.map((rawStroke, idx) => {
        const points = rawStroke.map((p) => [offsetX + p[0] * scale, offsetY + p[1] * scale]);
        return {
          points,
          sampled: samplePolyline(points, CHECKPOINT_STEP),
          group,
          localNum: idx + 1
        };
      });
    }

    loadPair(upperChar, lowerChar, mode) {
      this.upperChar = upperChar;
      this.lowerChar = lowerChar;
      this.mode = mode === 'upper' || mode === 'lower' ? mode : 'both';

      if (this.mode === 'both') {
        this.logicalW = 640;
        this.logicalH = 380;
        this.unitScale = 3.2;
        this.offsetY = 30;
        this.strokeWidth = 23;
        this.templateWidth = 25;
        this.guideHaloWidth = 33;
        this.hitRadius = 46;
        this.canvas.classList.add('is-wide');

        const upperEntries = this._mapStrokes(upperChar, 'upper', 10, this.offsetY, this.unitScale);
        const lowerEntries = this._mapStrokes(lowerChar, 'lower', 310, this.offsetY, this.unitScale);
        this.entries = [...upperEntries, ...lowerEntries];
      } else {
        this.logicalW = 400;
        this.logicalH = 400;
        this.unitScale = 4.0;
        this.offsetY = 0;
        this.strokeWidth = 28;
        this.templateWidth = 30;
        this.guideHaloWidth = 38;
        this.hitRadius = 52;
        this.canvas.classList.remove('is-wide');

        const ch = this.mode === 'lower' ? lowerChar : upperChar;
        this.entries = this._mapStrokes(ch, this.mode, 0, 0, this.unitScale);
      }

      this.reset(false);
      requestAnimationFrame(() => this.resize());
    }

    loadSymbol(sym) {
      const isLower = sym && sym === sym.toLowerCase() && sym !== sym.toUpperCase();
      this.loadPair(sym.toUpperCase(), sym.toLowerCase(), isLower ? 'lower' : 'upper');
    }

    _notifyProgress() {
      if (this.callbacks.onProgress) {
        this.callbacks.onProgress(this.currentStrokeIdx, this.entries.length, this.entries);
      }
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
      this._notifyProgress();
    }

    setColor(colorOrRainbow) {
      if (colorOrRainbow === 'rainbow') this.isRainbow = true;
      else { this.isRainbow = false; this.color = colorOrRainbow || '#2579B8'; }
    }

    setSPenOnly(flag) { this.sPenOnly = Boolean(flag); }

    playDemo() {
      if (!this.entries.length) return;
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

    _getStrokeBrush(strokeIdx) {
      if (!this.isRainbow) return this.color;
      const grad = this.ctx.createLinearGradient(0, 0, this.logicalW, this.logicalH);
      const offset = (strokeIdx || 0) * 0.15;
      const colors = ['#FF6B6B', '#FF9F1C', '#FFD166', '#06D6A0', '#38BDF8', '#7B61FF'];
      colors.forEach((c, i) => {
        grad.addColorStop(i / (colors.length - 1), colors[(i + Math.round(offset * 10)) % colors.length]);
      });
      return grad;
    }

    _getParticleColor() {
      if (!this.isRainbow) return Math.random() < 0.45 ? '#FFD166' : this.color;
      return CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    }

    _isAllowedPointer(e) {
      if (this.sPenOnly && e.pointerType === 'touch') return false;
      return true;
    }

    _handlePointerDown(e) {
      if (!this._isAllowedPointer(e)) {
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
      const pt = this._getLogicalPoint(e);
      this.liveTrail = [pt];
      this._checkProgress(pt);
    }

    _handlePointerMove(e) {
      if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
      if (!this._isAllowedPointer(e)) return;
      e.preventDefault();
      const pt = this._getLogicalPoint(e);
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
      const entry = this.entries[this.currentStrokeIdx];
      if (!entry || entry.sampled.length < 2) return;
      const stroke = entry.sampled;
      const lastIdx = stroke.length - 1;
      const endLook = Math.min(lastIdx, this.progressIdx + 3);

      let advanced = false;
      let matchedPt = null;
      for (let i = this.progressIdx; i <= endLook; i += 1) {
        if (dist(pt, stroke[i]) <= this.hitRadius) {
          if (i > this.progressIdx || this.progressIdx === 0) {
            this.progressIdx = Math.max(this.progressIdx, i);
            matchedPt = stroke[i];
            advanced = true;
          }
        }
      }

      if (advanced && matchedPt) {
        this._spawnSparkles(matchedPt[0], matchedPt[1], 4);
        if (window.SoundEngine) window.SoundEngine.playCrayonTick();
        const isDot = dist(stroke[0], stroke[lastIdx]) < 28;
        if (isDot || this.progressIdx / lastIdx >= COMPLETE_RATIO || this.progressIdx >= lastIdx) {
          this._finishCurrentStroke();
        }
      }
    }

    _finishCurrentStroke() {
      const entry = this.entries[this.currentStrokeIdx];
      const endPt = entry.sampled[entry.sampled.length - 1];
      this._spawnSparkles(endPt[0], endPt[1], 14);
      const finishedIdx = this.currentStrokeIdx;
      this.currentStrokeIdx += 1;
      this.progressIdx = 0;
      this.liveTrail = [];
      this._notifyProgress();

      if (this.currentStrokeIdx >= this.entries.length) {
        this.completed = true;
        this.isDrawing = false;
        this._spawnConfettiBurst();
        if (this.callbacks.onComplete) this.callbacks.onComplete(this.upperChar);
      } else if (this.callbacks.onStrokeDone) {
        this.callbacks.onStrokeDone(finishedIdx);
      }
    }

    _spawnSparkles(x, y, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 3.8;
        this.particles.push({
          kind: 'star', x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: 6 + Math.random() * 6,
          color: this._getParticleColor(),
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.025 + Math.random() * 0.02
        });
      }
    }

    _spawnConfettiBurst() {
      const cx = this.logicalW / 2;
      const cy = this.logicalH / 2;
      for (let i = 0; i < 72; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.0 + Math.random() * 8.2;
        this.particles.push({
          kind: i % 3 === 0 ? 'star' : 'rect',
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.8,
          size: 7 + Math.random() * 8,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.28,
          life: 1,
          decay: 0.011 + Math.random() * 0.01
        });
      }
    }

    _updateParticles(dtFactor) {
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.vy += (p.kind === 'rect' ? 0.16 : 0.08) * dtFactor;
        p.vx *= 0.985;
        p.rotation += p.vRot * dtFactor;
        p.life -= p.decay * dtFactor;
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
            this.demoT += dt * 0.00105;
            if (this.demoT >= 1) {
              this.demoT = 0;
              const prevGroup = this.entries[this.demoStrokeIdx] ? this.entries[this.demoStrokeIdx].group : null;
              this.demoStrokeIdx += 1;
              const nextGroup = this.entries[this.demoStrokeIdx] ? this.entries[this.demoStrokeIdx].group : null;
              this.demoPause = prevGroup && nextGroup && prevGroup !== nextGroup ? 360 : 240;
              if (this.demoStrokeIdx >= this.entries.length) this.stopDemo();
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
      const sx = (this.cssW * this.dpr) / this.logicalW;
      const sy = (this.cssH * this.dpr) / this.logicalH;
      ctx.save();
      ctx.setTransform(sx, 0, 0, sy, 0, 0);

      this._drawFourLinePaper(ctx);
      this._drawTemplate(ctx);

      if (this.demoActive) {
        this._drawDemo(ctx, now);
      } else {
        for (let i = 0; i < this.currentStrokeIdx; i += 1) {
          this._drawCompletedStroke(ctx, this.entries[i].points, i);
        }
        if (!this.completed && this.currentStrokeIdx < this.entries.length) {
          this._drawActiveGuide(ctx, now);
        }
        if (this.isDrawing && this.liveTrail.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 9;
          ctx.globalAlpha = 0.25;
          ctx.strokeStyle = this._getStrokeBrush(this.currentStrokeIdx);
          traceSmoothPath(ctx, this.liveTrail);
          ctx.stroke();
          ctx.restore();
        }
      }

      this._drawParticles(ctx);
      ctx.restore();
    }

    _drawFourLinePaper(ctx) {
      const w = this.logicalW;
      const h = this.logicalH;
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.strokeStyle = '#EFE6D5';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      const drawHLine = (yNorm, color, width, dash) => {
        const y = this.offsetY + yNorm * this.unitScale;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(18, y);
        ctx.lineTo(w - 18, y);
        ctx.stroke();
        ctx.restore();
      };

      drawHLine(20, '#D4E4F7', 2.5, null);
      drawHLine(46, '#C5D9F1', 2, [10, 8]);
      drawHLine(72, '#F4B6C2', 3, null);
      drawHLine(88, '#E4D9C8', 2, [8, 8]);

      if (this.mode === 'both') {
        ctx.save();
        ctx.strokeStyle = '#E6DEC8';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(320, 36);
        ctx.lineTo(320, h - 36);
        ctx.stroke();
        ctx.restore();

        // 左右淡色區標籤
        ctx.save();
        ctx.font = 'bold 14px "Noto Sans TC", "Segoe UI", sans-serif';
        ctx.fillStyle = '#A89F92';
        ctx.textAlign = 'center';
        ctx.fillText('① 大寫', 170, 36);
        ctx.fillText('② 小寫', 470, 36);
        ctx.restore();
      }

      ctx.restore();
    }

    _drawTemplate(ctx) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#E5DDD0';
      ctx.lineWidth = this.templateWidth;
      this.entries.forEach((entry) => {
        traceSmoothPath(ctx, entry.points);
        ctx.stroke();
      });
      ctx.restore();
    }

    _drawCompletedStroke(ctx, pts, idx) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = this._getStrokeBrush(idx);
      ctx.lineWidth = this.strokeWidth;
      traceSmoothPath(ctx, pts);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(4, this.strokeWidth * 0.22);
      traceSmoothPath(ctx, pts);
      ctx.stroke();
      ctx.restore();
    }

    _drawActiveGuide(ctx, now) {
      const entry = this.entries[this.currentStrokeIdx];
      if (!entry || entry.sampled.length < 2) return;
      const rawPts = entry.points;
      const sampled = entry.sampled;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = entry.group === 'lower'
        ? 'rgba(6, 214, 160, 0.24)'
        : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = this.guideHaloWidth;
      traceSmoothPath(ctx, rawPts);
      ctx.stroke();

      ctx.strokeStyle = entry.group === 'lower' ? '#129B74' : '#2579B8';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([12, 12]);
      ctx.lineDashOffset = -(now * 0.035);
      traceSmoothPath(ctx, rawPts);
      ctx.stroke();
      ctx.restore();

      if (this.progressIdx > 0) {
        const doneSlice = sampled.slice(0, this.progressIdx + 1);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = this._getStrokeBrush(this.currentStrokeIdx);
        ctx.lineWidth = this.strokeWidth;
        traceSmoothPath(ctx, doneSlice);
        ctx.stroke();
        ctx.restore();
      }

      const floatIdx = this.progressIdx + (sampled.length - 1 - this.progressIdx) * this.guidePhase;
      const i0 = Math.min(sampled.length - 1, Math.floor(floatIdx));
      const i1 = Math.min(sampled.length - 1, i0 + 1);
      const frac = floatIdx - i0;
      const gx = sampled[i0][0] + (sampled[i1][0] - sampled[i0][0]) * frac;
      const gy = sampled[i0][1] + (sampled[i1][1] - sampled[i0][1]) * frac;

      drawStar(ctx, gx, gy, 12, 5.5, 5, '#FFD166', now * 0.004);
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      const startPt = sampled[0];
      const pulse = 1 + Math.sin(now * 0.007) * 0.1;

      ctx.save();
      ctx.translate(startPt[0], startPt[1]);
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 107, 107, 0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FF6B6B';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px "Segoe UI", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(entry.localNum), 0, 0.5);
      ctx.restore();
    }

    _drawDemo(ctx, now) {
      for (let i = 0; i < this.demoStrokeIdx; i += 1) {
        this._drawCompletedStroke(ctx, this.entries[i].points, i);
      }
      const entry = this.entries[this.demoStrokeIdx];
      if (!entry || entry.sampled.length < 2) return;
      const sampled = entry.sampled;
      const t = this.demoPause > 0 ? 1 : Math.min(1, this.demoT);
      const floatIdx = t * (sampled.length - 1);
      const i0 = Math.floor(floatIdx);
      const i1 = Math.min(sampled.length - 1, i0 + 1);
      const frac = floatIdx - i0;
      const tip = [
        sampled[i0][0] + (sampled[i1][0] - sampled[i0][0]) * frac,
        sampled[i0][1] + (sampled[i1][1] - sampled[i0][1]) * frac
      ];
      const partial = sampled.slice(0, i0 + 1);
      partial.push(tip);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#FF9F1C';
      ctx.lineWidth = this.strokeWidth;
      traceSmoothPath(ctx, partial);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], 19, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.45)';
      ctx.fill();
      ctx.restore();
      drawStar(ctx, tip[0], tip[1], 13, 6, 5, '#FFFFFF', now * 0.008);
    }

    _drawParticles(ctx) {
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === 'star') drawStar(ctx, p.x, p.y, p.size, p.size * 0.45, 5, p.color, p.rotation);
        else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      });
    }
  }

  window.TracingBoard = TracingBoard;
})();

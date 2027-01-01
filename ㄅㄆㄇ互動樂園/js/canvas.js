/**
 * ㄅㄆㄇ 互動樂園 — 高寬容度幼兒筆順描寫畫板（HTML5 Canvas + PointerEvents）
 * 支援 Galaxy Tab S8+ S Pen 防手掌誤觸、動態星光筆順示範、彩色蠟筆與彩虹筆、星星撒花特效
 */
(function () {
  const LOGICAL_SIZE = 400; // 400x400 邏輯座標，映射自 0..100 筆順網格
  const SCALE = LOGICAL_SIZE / 100;
  const HIT_RADIUS = 13; // 0..100 空間中的高寬容半徑（約 52px）
  const CHECKPOINT_STEP = 5;
  const MIN_CHECKPOINTS = 6;
  const COMPLETE_RATIO = 0.85;

  const CONFETTI_COLORS = [
    '#FF6B6B', '#FFD166', '#06D6A0', '#4ECDC4',
    '#7B61FF', '#FF8FAB', '#FF9F1C', '#38BDF8'
  ];

  function dist(a, b) {
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    return Math.hypot(dx, dy);
  }

  /**
   * 將折線控制點取樣成等距的平滑點序列（0..100 空間）
   */
  function samplePolyline(rawPoints, step) {
    if (!rawPoints || rawPoints.length < 2) return rawPoints ? rawPoints.slice() : [];
    // 先計算總長度
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < rawPoints.length - 1; i += 1) {
      const l = dist(rawPoints[i], rawPoints[i + 1]);
      segLens.push(l);
      totalLen += l;
    }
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

  /**
   * 依轉角角度繪製路徑：平緩弧線（<= 30°）用二次貝茲平滑過渡，銳利轉折（> 30°）維持俐落折角
   * （0..100 → 400x400）
   */
  function traceSmoothPath(ctx, pts) {
    if (!pts || pts.length === 0) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * SCALE, pts[0][1] * SCALE);
    if (pts.length === 2) {
      ctx.lineTo(pts[1][0] * SCALE, pts[1][1] * SCALE);
      return;
    }
    const SHARP_ANGLE_RAD = (30 * Math.PI) / 180;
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
        const mx = ((pCurr[0] + pNext[0]) / 2) * SCALE;
        const my = ((pCurr[1] + pNext[1]) / 2) * SCALE;
        ctx.quadraticCurveTo(pCurr[0] * SCALE, pCurr[1] * SCALE, mx, my);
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

      this.symbol = 'ㄅ';
      this.rawStrokes = [];
      this.sampledStrokes = [];
      this.currentStrokeIdx = 0;
      this.progressIdx = 0; // 目前筆畫已完成到的取樣點索引
      this.completed = false;
      this.isDrawing = false;
      this.activePointerId = null;
      this.liveTrail = []; // 手指即時跟隨的小蠟筆尾跡

      this.color = '#FF6B6B';
      this.isRainbow = false;
      this.sPenOnly = false;

      // 示範動畫狀態
      this.demoActive = false;
      this.demoStrokeIdx = 0;
      this.demoT = 0;
      this.demoPause = 0;

      // 引導光點動畫
      this.guidePhase = 0;
      this.lastFrameTime = 0;
      this.rafId = null;

      // 星星 & 撒花粒子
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
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      return [x, y];
    }

    _getStrokeBrush(strokeIdx) {
      if (!this.isRainbow) return this.color;
      const grad = this.ctx.createLinearGradient(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      const offset = (strokeIdx || 0) * 0.15;
      const colors = ['#FF6B6B', '#FF9F1C', '#FFD166', '#06D6A0', '#38BDF8', '#7B61FF'];
      colors.forEach((c, i) => {
        grad.addColorStop(i / (colors.length - 1), colors[(i + Math.round(offset * 10)) % colors.length]);
      });
      return grad;
    }

    _getParticleColor() {
      if (!this.isRainbow) {
        return Math.random() < 0.45 ? '#FFD166' : this.color;
      }
      return CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    }

    loadSymbol(symbol) {
      this.symbol = symbol;
      const allStrokes = window.BOPOMOFO_STROKES || {};
      this.rawStrokes = (allStrokes[symbol] || []).map((s) => s.map((p) => p.slice()));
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
      if (this.callbacks.onProgress) {
        this.callbacks.onProgress(0, this.sampledStrokes.length);
      }
    }

    setColor(colorOrRainbow) {
      if (colorOrRainbow === 'rainbow') {
        this.isRainbow = true;
      } else {
        this.isRainbow = false;
        this.color = colorOrRainbow || '#FF6B6B';
      }
    }

    setSPenOnly(flag) {
      this.sPenOnly = Boolean(flag);
    }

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

    // ============ Pointer 互動與寬容度判定 ============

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
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (err) { /* ignore */ }

      const pt = this._getNormalizedPoint(e);
      this.liveTrail = [pt];
      this._checkProgress(pt);
    }

    _handlePointerMove(e) {
      if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
      if (!this._isAllowedPointer(e)) return;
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
      const startLook = this.progressIdx;
      const endLook = Math.min(lastIdx, this.progressIdx + 3);

      let advanced = false;
      let matchedPt = null;
      for (let i = startLook; i <= endLook; i += 1) {
        if (dist(pt, stroke[i]) <= HIT_RADIUS) {
          if (i > this.progressIdx || this.progressIdx === 0) {
            this.progressIdx = Math.max(this.progressIdx, i);
            matchedPt = stroke[i];
            advanced = true;
          }
        }
      }

      if (advanced && matchedPt) {
        this._spawnSparkles(matchedPt[0] * SCALE, matchedPt[1] * SCALE, 4);
        if (window.SoundEngine) window.SoundEngine.playCrayonTick();

        const ratio = this.progressIdx / lastIdx;
        if (ratio >= COMPLETE_RATIO || this.progressIdx >= lastIdx) {
          this._finishCurrentStroke();
        }
      }
    }

    _finishCurrentStroke() {
      const stroke = this.sampledStrokes[this.currentStrokeIdx];
      const endPt = stroke[stroke.length - 1];
      this._spawnSparkles(endPt[0] * SCALE, endPt[1] * SCALE, 14);

      const finishedIdx = this.currentStrokeIdx;
      this.currentStrokeIdx += 1;
      this.progressIdx = 0;
      this.liveTrail = [];

      if (this.callbacks.onProgress) {
        this.callbacks.onProgress(this.currentStrokeIdx, this.sampledStrokes.length);
      }

      if (this.currentStrokeIdx >= this.sampledStrokes.length) {
        this.completed = true;
        this.isDrawing = false;
        this._spawnConfettiBurst();
        if (this.callbacks.onComplete) this.callbacks.onComplete(this.symbol);
      } else {
        if (this.callbacks.onStrokeDone) this.callbacks.onStrokeDone(finishedIdx);
      }
    }

    // ============ 粒子特效 ============

    _spawnSparkles(x, y, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 3.8;
        this.particles.push({
          kind: 'star',
          x,
          y,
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
      const cx = LOGICAL_SIZE / 2;
      const cy = LOGICAL_SIZE / 2;
      for (let i = 0; i < 65; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.8 + Math.random() * 7.5;
        this.particles.push({
          kind: i % 3 === 0 ? 'star' : 'rect',
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.6,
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

    // ============ 主繪圖迴圈 ============

    _startLoop() {
      this.lastFrameTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(48, Math.max(4, now - this.lastFrameTime));
        this.lastFrameTime = now;
        const dtFactor = dt / 16.67;

        this.guidePhase = (this.guidePhase + dt * 0.00055) % 1;

        if (this.demoActive) {
          if (this.demoPause > 0) {
            this.demoPause -= dt;
          } else {
            this.demoT += dt * 0.00095;
            if (this.demoT >= 1) {
              this.demoT = 0;
              this.demoStrokeIdx += 1;
              this.demoPause = 280;
              if (this.demoStrokeIdx >= this.sampledStrokes.length) {
                this.stopDemo();
              }
            }
          }
        }

        this._updateParticles(dtFactor);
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

      // 1. 暖米色畫紙與田字格／米字格虛線
      this._drawPaperGrid(ctx);

      // 2. 淡色完整底字模板（與筆順座標 100% 重合）
      this._drawTemplate(ctx);

      if (this.demoActive) {
        this._drawDemo(ctx, now);
      } else {
        // 3. 已完成的筆畫
        for (let i = 0; i < this.currentStrokeIdx; i += 1) {
          this._drawCompletedStroke(ctx, this.rawStrokes[i], i);
        }

        // 4. 當前引導筆畫
        if (!this.completed && this.currentStrokeIdx < this.rawStrokes.length) {
          this._drawActiveGuide(ctx, now);
        }

        // 5. 手指即時跟隨的小蠟筆光暈
        if (this.isDrawing && this.liveTrail.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 10;
          ctx.globalAlpha = 0.25;
          ctx.strokeStyle = this._getStrokeBrush(this.currentStrokeIdx);
          traceSmoothPath(ctx, this.liveTrail);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. 粒子特效（星星與撒花）
      this._drawParticles(ctx);

      ctx.restore();
    }

    _drawPaperGrid(ctx) {
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // 外框柔邊
      ctx.save();
      ctx.strokeStyle = '#EFE6D5';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, LOGICAL_SIZE - 20, LOGICAL_SIZE - 20);

      // 米字格虛線
      ctx.strokeStyle = '#E8DEC9';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);

      ctx.beginPath();
      ctx.moveTo(LOGICAL_SIZE / 2, 14);
      ctx.lineTo(LOGICAL_SIZE / 2, LOGICAL_SIZE - 14);
      ctx.moveTo(14, LOGICAL_SIZE / 2);
      ctx.lineTo(LOGICAL_SIZE - 14, LOGICAL_SIZE / 2);
      ctx.stroke();

      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(18, 18);
      ctx.lineTo(LOGICAL_SIZE - 18, LOGICAL_SIZE - 18);
      ctx.moveTo(LOGICAL_SIZE - 18, 18);
      ctx.lineTo(18, LOGICAL_SIZE - 18);
      ctx.stroke();

      ctx.restore();
    }

    _drawTemplate(ctx) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#E5DDD0';
      ctx.lineWidth = 30;
      this.rawStrokes.forEach((pts) => {
        traceSmoothPath(ctx, pts);
        ctx.stroke();
      });
      ctx.restore();
    }

    _drawCompletedStroke(ctx, pts, idx) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = this._getStrokeBrush(idx);
      ctx.lineWidth = 28;
      traceSmoothPath(ctx, pts);
      ctx.stroke();

      // 蠟筆柔光高光邊
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 6;
      traceSmoothPath(ctx, pts);
      ctx.stroke();
      ctx.restore();
    }

    _drawActiveGuide(ctx, now) {
      const rawPts = this.rawStrokes[this.currentStrokeIdx];
      const sampled = this.sampledStrokes[this.currentStrokeIdx];
      if (!rawPts || !sampled || sampled.length < 2) return;

      // 1. 發光粗虛線軌道
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 180, 67, 0.28)';
      ctx.lineWidth = 38;
      traceSmoothPath(ctx, rawPts);
      ctx.stroke();

      ctx.strokeStyle = '#FF9F1C';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([12, 12]);
      ctx.lineDashOffset = -(now * 0.035);
      traceSmoothPath(ctx, rawPts);
      ctx.stroke();
      ctx.restore();

      // 2. 已描過的部分（平滑填滿）
      if (this.progressIdx > 0) {
        const doneSlice = sampled.slice(0, this.progressIdx + 1);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = this._getStrokeBrush(this.currentStrokeIdx);
        ctx.lineWidth = 28;
        traceSmoothPath(ctx, doneSlice);
        ctx.stroke();
        ctx.restore();
      }

      // 3. 沿筆順移動的小星星引導游標（若尚未開始描寫或從當前進度往前跑）
      const floatIdx = this.progressIdx + (sampled.length - 1 - this.progressIdx) * this.guidePhase;
      const i0 = Math.min(sampled.length - 1, Math.floor(floatIdx));
      const i1 = Math.min(sampled.length - 1, i0 + 1);
      const frac = floatIdx - i0;
      const gx = (sampled[i0][0] + (sampled[i1][0] - sampled[i0][0]) * frac) * SCALE;
      const gy = (sampled[i0][1] + (sampled[i1][1] - sampled[i0][1]) * frac) * SCALE;

      drawStar(ctx, gx, gy, 13, 6, 5, '#FFD166', now * 0.004);
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx, gy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      // 4. 起筆數字圓形徽章（脈衝呼吸動畫）
      const startPt = sampled[0];
      const sx = startPt[0] * SCALE;
      const sy = startPt[1] * SCALE;
      const pulse = 1 + Math.sin(now * 0.007) * 0.1;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(pulse, pulse);

      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 107, 107, 0.25)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#FF6B6B';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(this.currentStrokeIdx + 1), 0, 0.5);
      ctx.restore();
    }

    _drawDemo(ctx, now) {
      // 已示範完畢的筆畫
      for (let i = 0; i < this.demoStrokeIdx; i += 1) {
        this._drawCompletedStroke(ctx, this.rawStrokes[i], i);
      }

      const sampled = this.sampledStrokes[this.demoStrokeIdx];
      if (!sampled || sampled.length < 2) return;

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
      ctx.lineWidth = 28;
      traceSmoothPath(ctx, partial);
      ctx.stroke();
      ctx.restore();

      const tx = tip[0] * SCALE;
      const ty = tip[1] * SCALE;
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx, ty, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.45)';
      ctx.fill();
      ctx.restore();
      drawStar(ctx, tx, ty, 15, 7, 5, '#FFFFFF', now * 0.008);
    }

    _drawParticles(ctx) {
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === 'star') {
          drawStar(ctx, p.x, p.y, p.size, p.size * 0.45, 5, p.color, p.rotation);
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      });
    }

    destroy() {
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointercancel', this._onPointerUp);
      window.removeEventListener('resize', this._onResize);
      if (this._ro) this._ro.disconnect();
    }
  }

  window.TracingBoard = TracingBoard;
})();
